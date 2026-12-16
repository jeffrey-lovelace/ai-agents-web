using System.Threading.RateLimiting;
using AiAgentsWeb.Api.Contact;
using AiAgentsWeb.Api.Contact.Spam;
using AiAgentsWeb.Api.Contact.Storage;
using Azure.Data.Tables;
using Azure.Identity;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Configuration;

public static class ContactServiceCollectionExtensions
{
    public static IServiceCollection AddContact(
        this IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddSingleton<ISpamRule, HoneypotRule>();
        services.AddSingleton<ISpamRule, MinimumFillTimeRule>();
        services.AddScoped<IContactService, ContactService>();

        return services
            .AddContactStorage(configuration, environment)
            .AddContactRateLimit();
    }

    private static IServiceCollection AddContactStorage(
        this IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        var options = configuration.GetSection(ContactStorageOptions.SectionName).Get<ContactStorageOptions>()
            ?? new ContactStorageOptions();

        if (options.TableServiceUri is { } tableServiceUri)
        {
            return services
                .AddSingleton(new TableClient(tableServiceUri, options.TableName, new DefaultAzureCredential()))
                .AddSingleton<IContactSubmissionStore, TableContactSubmissionStore>();
        }

        if (!environment.IsDevelopment())
        {
            // Failing at startup is better than accepting requests that would be lost.
            throw new InvalidOperationException(
                $"{ContactStorageOptions.SectionName}:{nameof(ContactStorageOptions.TableServiceUri)} is required outside Development.");
        }

        return services.AddSingleton<IContactSubmissionStore, InMemoryContactSubmissionStore>();
    }

    private static IServiceCollection AddContactRateLimit(this IServiceCollection services)
    {
        services.AddOptions<ContactRateLimitOptions>()
            .BindConfiguration(ContactRateLimitOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        return services.AddRateLimiter(limiter =>
        {
            limiter.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            limiter.AddPolicy(ContactEndpoints.RateLimitPolicy, httpContext =>
            {
                var options = httpContext.RequestServices
                    .GetRequiredService<IOptions<ContactRateLimitOptions>>().Value;

                return RateLimitPartition.GetFixedWindowLimiter(
                    httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = options.PermitLimit,
                        Window = TimeSpan.FromMinutes(options.WindowMinutes),
                    });
            });
        });
    }
}
