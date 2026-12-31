using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Agents.Models;

/// <summary>The text is empty when the provider's content filter stopped the turn.</summary>
public sealed record ModelAnswer(string Text, TokenUsage? Usage, bool IsFiltered = false) : IBilledAnswer;
