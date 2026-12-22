namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>Tokens of one call, as the provider reports them. Cached input tokens are part of the input tokens.</summary>
public sealed record DemoTokenUsage(int InputTokens, int CachedInputTokens, int OutputTokens);
