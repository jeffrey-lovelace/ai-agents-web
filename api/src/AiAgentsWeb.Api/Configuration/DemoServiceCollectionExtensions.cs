using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Contact.Storage;
using AiAgentsWeb.Api.Demo;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Azure.Core;
using Azure.Identity;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Configuration;

public static class DemoServiceCollectionExtensions
{
    public const string InvalidCode = "invalid";

    public static IServiceCollection AddDemo(
        this IServiceCollection services,
        IConfiguration configuration,
        IHostEnvironment environment)
    {
        services.AddOptions<DemoOptions>()
            .BindConfiguration(DemoOptions.SectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        services.TryAddSingleton(TimeProvider.System);
        services.AddSingleton<DemoPricing>();
        services.AddSingleton(provider =>
        {
            var limits = provider.GetRequiredService<IOptions<DemoOptions>>().Value;
            return new VisitorAllowance(limits.VisitorConversationsPerDay, limits.VisitorMessagesPerDay);
        });
        services.AddScoped<DemoAgentService>();
        services.Configure<ProblemDetailsOptions>(problems => problems.CustomizeProblemDetails += AddInvalidCode);

        var options = configuration.GetSection(DemoOptions.SectionName).Get<DemoOptions>() ?? new DemoOptions();
        return services
            .AddDemoChatClient(options, environment)
            .AddDemoSpendLedger(options, configuration, environment);
    }

    // Validation answers 400 before the endpoint runs; the web reads the same code field as in other refusals.
    private static void AddInvalidCode(ProblemDetailsContext context)
    {
        if (context.HttpContext.Request.Path.StartsWithSegments(DemoEndpoints.MessagesPath)
            && context.ProblemDetails.Status == StatusCodes.Status400BadRequest)
        {
            context.ProblemDetails.Extensions["code"] = InvalidCode;
        }
    }

    private static IServiceCollection AddDemoChatClient(
        this IServiceCollection services, DemoOptions options, IHostEnvironment environment)
    {
        if (options.Endpoint is not null)
        {
            services.AddSingleton<TokenCredential>(new DefaultAzureCredential());
            services.AddHttpClient<IDemoChatClient, FoundryDemoChatClient>(client =>
                // The service has its own, shorter, timeout; this one only stops a stuck connection.
                client.Timeout = TimeSpan.FromSeconds(options.TimeoutSeconds * 2));
            return services;
        }

        RequireDevelopment(environment, nameof(DemoOptions.Endpoint));
        return services.AddSingleton<IDemoChatClient, ScriptedDemoChatClient>();
    }

    private static IServiceCollection AddDemoSpendLedger(
        this IServiceCollection services, DemoOptions options, IConfiguration configuration, IHostEnvironment environment)
    {
        var tableServiceUri = configuration.GetSection(ContactStorageOptions.SectionName)
            .Get<ContactStorageOptions>()?.TableServiceUri;

        if (tableServiceUri is not null && !string.IsNullOrWhiteSpace(options.SpendTableName))
        {
            return services.AddSingleton<ISpendLedger>(
                new TableSpendLedger(
                new CounterTable(tableServiceUri, options.SpendTableName, new DefaultAzureCredential()), DemoSpendKey.Of));
        }

        RequireDevelopment(environment, nameof(DemoOptions.SpendTableName));
        return services.AddSingleton<ISpendLedger, InMemorySpendLedger>();
    }

    private static void RequireDevelopment(IHostEnvironment environment, string setting)
    {
        if (!environment.IsDevelopment())
        {
            // Without it the demo would spend without a ledger, or never answer.
            throw new InvalidOperationException($"{DemoOptions.SectionName}:{setting} is required outside Development.");
        }
    }
}
