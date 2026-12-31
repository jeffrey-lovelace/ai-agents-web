using AiAgentsWeb.Agents.Agents;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>What must never be in a file, a log or an answer. Read when the app starts.</summary>
public interface IAgentSecrets
{
    /// <summary>The key that signs conversations and test sessions. The app does not start without it.</summary>
    Task<byte[]> GetSigningKeyAsync(CancellationToken cancellationToken);

    /// <summary>The key of the agent's AI provider account. Empty when the scripted model answers.</summary>
    /// <exception cref="InvalidAgentException">The agent has no key.</exception>
    Task<string> GetProviderKeyAsync(AgentId agent, CancellationToken cancellationToken);
}
