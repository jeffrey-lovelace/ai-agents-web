using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;
using AiAgentsWeb.Agents.Models;
using AiAgentsWeb.Agents.Storage;
using AiAgentsWeb.Agents.TestPage;
using Azure.Core;
using Azure.Identity;
using Azure.Security.KeyVault.Secrets;
using Azure.Storage.Blobs;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Configuration;

public static class AgentsServiceCollectionExtensions
{
    public static IServiceCollection AddAgents(
        this IServiceCollection services, IConfiguration configuration, IHostEnvironment environment)
    {
        // This switch of ASP.NET Core believes the forwarded headers of anyone.
        if (configuration.GetValue<bool>("ForwardedHeaders_Enabled"))
        {
            throw new InvalidOperationException("Use Agents:TrustedProxies instead of ASPNETCORE_FORWARDEDHEADERS_ENABLED.");
        }

        var isDevelopment = environment.IsDevelopment();
        services.AddOptions<AgentsOptions>().BindConfiguration(AgentsOptions.SectionName).ValidateDataAnnotations()
            .Validate(options => !isDevelopment || options.Folder.Length > 0, "Set Agents:Folder to a folder outside the repository.")
            // Without them every visitor has the proxy's address and shares one limit.
            .Validate(options => isDevelopment || options.TrustedProxies.Count > 0, "Agents:TrustedProxies is required outside Development.")
            .ValidateOnStart();
        services.AddOptions<OpenAiOptions>().BindConfiguration(OpenAiOptions.SectionName).ValidateDataAnnotations().ValidateOnStart();

        services.TryAddSingleton(TimeProvider.System);
        services.AddSingleton<AgentCatalog>();
        services.AddHostedService(provider => provider.GetRequiredService<AgentCatalog>());
        services.AddSingleton<NewAgentCommand>();
        services.AddSingleton<ConversationSigner>();
        services.AddSingleton<TestPageSession>();
        services.AddScoped<AgentService>();

        return isDevelopment ? services.AddLocalAgents(configuration) : services.AddAzureAgents();
    }

    private static IServiceCollection AddLocalAgents(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton<IAgentSource, FolderAgentSource>();
        services.AddSingleton<IAgentSecrets, LocalAgentSecrets>();
        services.AddSingleton<IUsageStore, MemoryUsageStore>();

        var openAi = configuration.GetSection(OpenAiOptions.SectionName).Get<OpenAiOptions>() ?? new OpenAiOptions();
        return openAi.ApiKey.Length == 0 ? services.AddSingleton<IAgentModel, ScriptedModel>() : services.AddOpenAi();
    }

    // Reached with the identity of the app, so no setting holds a key.
    private static IServiceCollection AddAzureAgents(this IServiceCollection services)
    {
        services.AddOptions<AgentStorageOptions>().BindConfiguration(AgentStorageOptions.SectionName).ValidateDataAnnotations().ValidateOnStart();
        services.AddSingleton<TokenCredential>(_ => new DefaultAzureCredential());

        services.AddSingleton(provider => new BlobServiceClient(StorageOf(provider).BlobServiceUri, provider.GetRequiredService<TokenCredential>())
            .GetBlobContainerClient(StorageOf(provider).ContainerName));
        services.AddSingleton(provider => new SecretClient(StorageOf(provider).VaultUri, provider.GetRequiredService<TokenCredential>()));
        services.AddSingleton(provider => new CounterTable(
            StorageOf(provider).TableServiceUri!, StorageOf(provider).TableName!, provider.GetRequiredService<TokenCredential>()));

        services.AddSingleton<IAgentSource, BlobAgentSource>();
        services.AddSingleton<IAgentSecrets, VaultAgentSecrets>();
        services.AddSingleton<IUsageStore, TableUsageStore>();
        services.AddHostedService<ConversationRetentionWorker>();
        return services.AddOpenAi();
    }

    private static AgentStorageOptions StorageOf(IServiceProvider provider) =>
        provider.GetRequiredService<IOptions<AgentStorageOptions>>().Value;

    private static IServiceCollection AddOpenAi(this IServiceCollection services)
    {
        // Its loggers write the whole exception of a failed call. The outcome is logged by us, without text.
        services.AddHttpClient<IAgentModel, OpenAiModel>().RemoveAllLoggers();
        return services;
    }
}
