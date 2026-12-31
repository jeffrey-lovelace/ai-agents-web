namespace AiAgentsWeb.AgentCore;

/// <summary>Prices of a model in USD per million tokens.</summary>
public sealed record TokenPrices(decimal Input, decimal CachedInput, decimal CacheWrite, decimal Output)
{
    /// <summary>Cost in micro-USD, so sums stay exact, rounded up.</summary>
    public long CostMicroUsd(TokenUsage usage)
    {
        ArgumentNullException.ThrowIfNull(usage);
        var cached = Math.Min(usage.CachedInputTokens, usage.InputTokens);
        var written = Math.Min(usage.CacheWriteTokens, usage.InputTokens - cached);

        // Prices are per million tokens and the result is in millionths of a dollar, so the two cancel.
        var cost = ((usage.InputTokens - cached - written) * Input)
            + (cached * CachedInput)
            + (written * CacheWrite)
            + (usage.OutputTokens * Output);
        return (long)Math.Ceiling(cost);
    }

    /// <summary>The most a call can cost: all its input at the dearest price for tokens that are not cached yet.</summary>
    public long WorstCostMicroUsd(int inputTokens, int outputTokens) =>
        (long)Math.Ceiling((inputTokens * Math.Max(Input, CacheWrite)) + (outputTokens * Output));
}
