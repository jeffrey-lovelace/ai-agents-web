namespace AiAgentsWeb.AgentCore;

/// <summary>
/// The model's answer. When the provider's content filter stopped the turn there is no content to show, and usage is
/// null if the provider did not report it.
/// </summary>
public sealed record ChatCompletion(string Content, TokenUsage? Usage, bool IsFiltered = false);
