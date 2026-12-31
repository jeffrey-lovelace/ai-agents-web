using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Agents.Models;

/// <summary>The model behind the agents. It keeps nothing between calls, and the key comes with each one.</summary>
public interface IAgentModel
{
    /// <exception cref="ProviderException">The provider failed or gave an answer that cannot be shown.</exception>
    /// <exception cref="OperationCanceledException">The token was cancelled.</exception>
    Task<ModelAnswer> CompleteAsync(AgentPrompt prompt, string providerKey, CancellationToken cancellationToken);
}
