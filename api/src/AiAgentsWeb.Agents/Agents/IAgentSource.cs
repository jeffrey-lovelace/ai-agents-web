namespace AiAgentsWeb.Agents.Agents;

/// <summary>Where the agents are stored.</summary>
public interface IAgentSource
{
    Task<IReadOnlyList<string>> ListAsync(CancellationToken cancellationToken);

    /// <exception cref="InvalidAgentException">The agent's files are missing or cannot be read.</exception>
    Task<AgentFiles> ReadAsync(string name, CancellationToken cancellationToken);
}
