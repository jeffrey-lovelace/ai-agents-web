namespace AiAgentsWeb.AgentCore;

/// <summary>What a call to the model gave.</summary>
public interface IBilledAnswer
{
    /// <summary>Null when the provider billed the turn without saying how much.</summary>
    TokenUsage? Usage { get; }
}
