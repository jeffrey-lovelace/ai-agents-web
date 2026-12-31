namespace AiAgentsWeb.AgentCore;

/// <summary>
/// Tokens of one call, as the provider reports them. Cached input tokens and those written to the cache are part of
/// the input tokens.
/// </summary>
public sealed record TokenUsage(int InputTokens, int CachedInputTokens, int OutputTokens, int CacheWriteTokens = 0);
