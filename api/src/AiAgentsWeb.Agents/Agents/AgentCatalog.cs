using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Configuration;
using AiAgentsWeb.Agents.Storage;
using AiAgentsWeb.Agents.TestPage;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>The agents in use, read when the app starts. An invalid one is left out and the others keep working.</summary>
public sealed partial class AgentCatalog(
    IAgentSource source,
    IAgentSecrets secrets,
    IUsageStore usage,
    IOptions<AgentsOptions> options,
    IHostEnvironment environment,
    ILogger<AgentCatalog> logger) : IHostedService, IDisposable
{
    private readonly Dictionary<AgentId, AgentContext> _agents = [];

    public AgentContext? Find(AgentId id) => _agents.GetValueOrDefault(id);

    public async Task StartAsync(CancellationToken cancellationToken)
    {
        var signer = new Signer(await secrets.GetSigningKeyAsync(cancellationToken));
        foreach (var name in await source.ListAsync(cancellationToken))
        {
            try
            {
                var definition = AgentDefinition.Parse(await source.ReadAsync(name, cancellationToken));
                await AddAsync(definition, signer, cancellationToken);
                LogLoaded(name, TestPageEndpoints.PathOf(definition.Id));
            }
            catch (InvalidAgentException exception)
            {
                LogRejected(name, exception.Message);
            }
        }
    }

    public Task StopAsync(CancellationToken cancellationToken) => Task.CompletedTask;

    public void Dispose()
    {
        foreach (var agent in _agents.Values)
        {
            agent.Dispose();
        }
    }

    private async Task AddAsync(AgentDefinition definition, Signer signer, CancellationToken cancellationToken)
    {
        if (_agents.ContainsKey(definition.Id))
        {
            throw new InvalidAgentException("Another agent already has this Id.");
        }

        var limits = options.Value;
        var privacyUrl = limits.PrivacyUrls.GetValueOrDefault(definition.Configuration.Language!);
        if (privacyUrl is null && !environment.IsDevelopment())
        {
            throw new InvalidAgentException("Agents:PrivacyUrls has no address for its language.");
        }

        _agents.Add(definition.Id, new AgentContext(
            definition,
            signer,
            await secrets.GetProviderKeyAsync(definition.Id, cancellationToken),
            privacyUrl,
            usage.LedgerOf(definition.Id),
            new VisitorAllowance(limits.VisitorConversationsPerDay, limits.VisitorMessagesPerDay),
            usage.ConversationsOf(definition.Id),
            new PasswordAttempts()));
    }

    [LoggerMessage(LogLevel.Information, "Agent {Name} loaded. Test page: {Path}")]
    private partial void LogLoaded(string name, string path);

    [LoggerMessage(LogLevel.Error, "Agent {Name} rejected: {Reason}")]
    private partial void LogRejected(string name, string reason);
}
