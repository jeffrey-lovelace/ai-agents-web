using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;
using AiAgentsWeb.Agents.Models;
using AiAgentsWeb.Agents.TestPage;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace AiAgentsWeb.Agents.Configuration;

public static class AgentsServiceCollectionExtensions
{
    public static IServiceCollection AddAgents(
        this IServiceCollection services, IConfiguration configuration, IHostEnvironment environment)
    {
        if (!environment.IsDevelopment())
        {
            // The spend is in memory and a scripted model answers without a key: neither may serve customers.
            throw new InvalidOperationException("The agents run only in Development until they have their own storage (ADR 13).");
        }

        services.AddOptions<AgentsOptions>().BindConfiguration(AgentsOptions.SectionName).ValidateDataAnnotations().ValidateOnStart();
        services.AddOptions<OpenAiOptions>().BindConfiguration(OpenAiOptions.SectionName).ValidateDataAnnotations().ValidateOnStart();

        services.TryAddSingleton(TimeProvider.System);
        services.AddSingleton<IAgentSource, FolderAgentSource>();
        services.AddSingleton<AgentCatalog>();
        services.AddHostedService(provider => provider.GetRequiredService<AgentCatalog>());
        services.AddSingleton<NewAgentCommand>();
        services.AddSingleton<Signer>();
        services.AddSingleton<ConversationSigner>();
        services.AddSingleton<TestPageSession>();
        services.AddScoped<AgentService>();

        var openAi = configuration.GetSection(OpenAiOptions.SectionName).Get<OpenAiOptions>() ?? new OpenAiOptions();
        if (openAi.ApiKey.Length == 0)
        {
            return services.AddSingleton<IAgentModel, ScriptedModel>();
        }

        // Its loggers write the whole exception of a failed call. The outcome is logged by us, without text.
        services.AddHttpClient<IAgentModel, OpenAiModel>().RemoveAllLoggers();
        return services;
    }
}
