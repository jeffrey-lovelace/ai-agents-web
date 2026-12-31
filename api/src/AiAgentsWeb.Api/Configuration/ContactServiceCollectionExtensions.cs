using AiAgentsWeb.Api.Contact;
using AiAgentsWeb.Api.Contact.Spam;
using AiAgentsWeb.Api.Contact.Storage;
using Azure.Data.Tables;
using Azure.Identity;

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
            .AddPerAddressRateLimit<ContactRateLimitOptions>(
                ContactEndpoints.RateLimitPolicy, ContactRateLimitOptions.SectionName);
    }

    private static IServiceCollection AddContactStorage(
        this IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        var options = configuration.GetSection(ContactStorageOptions.SectionName).Get<ContactStorageOptions>()
            ?? new ContactStorageOptions();

        services.AddContactRetention(options.RetentionMonths);

        if (options.TableServiceUri is { } tableServiceUri)
        {
            return services
                .AddSingleton(new TableClient(tableServiceUri, options.TableName, new DefaultAzureCredential()))
                .AddContactStore<TableContactSubmissionStore>();
        }

        if (!environment.IsDevelopment())
        {
            // Failing at startup is better than accepting requests that would be lost.
            throw new InvalidOperationException(
                $"{ContactStorageOptions.SectionName}:{nameof(ContactStorageOptions.TableServiceUri)} is required outside Development.");
        }

        return services.AddContactStore<InMemoryContactSubmissionStore>();
    }

    private static IServiceCollection AddContactStore<TStore>(this IServiceCollection services)
        where TStore : class, IContactSubmissionStore, IExpiringContactStore =>
        services
            .AddSingleton<TStore>()
            .AddSingleton<IContactSubmissionStore>(provider => provider.GetRequiredService<TStore>())
            .AddSingleton<IExpiringContactStore>(provider => provider.GetRequiredService<TStore>());

    private static void AddContactRetention(this IServiceCollection services, int? retentionMonths)
    {
        if (retentionMonths is not { } months)
        {
            return;
        }

        if (months < 1)
        {
            // Zero or less would delete every request.
            throw new InvalidOperationException(
                $"{ContactStorageOptions.SectionName}:{nameof(ContactStorageOptions.RetentionMonths)} must be 1 or more.");
        }

        services.AddHostedService(provider => ActivatorUtilities.CreateInstance<ContactRetentionWorker>(provider, months));
    }
}
