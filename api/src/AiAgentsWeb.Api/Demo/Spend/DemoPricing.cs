using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo.Agent;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>Turns token counts into money with the configured prices, in micro-USD so sums stay exact.</summary>
public sealed class DemoPricing(IOptions<DemoOptions> options)
{
    private const decimal MicroUsdPerUsd = 1_000_000m;

    // Foundry has no separate price for cache writes: they count as any input.
    public long CostMicroUsd(TokenUsage usage) => new TokenPrices(
        options.Value.InputUsdPerMillionTokens,
        options.Value.CachedInputUsdPerMillionTokens,
        CacheWrite: options.Value.InputUsdPerMillionTokens,
        options.Value.OutputUsdPerMillionTokens).CostMicroUsd(usage);

    /// <summary>The most this call can cost: its input at the bound with nothing cached, and the longest answer.</summary>
    public long ReservationMicroUsd(DemoPrompt prompt)
    {
        ArgumentNullException.ThrowIfNull(prompt);
        return CostMicroUsd(new TokenUsage(prompt.InputTokenUpperBound, 0, prompt.MaxOutputTokens));
    }

    public long DailyLimitMicroUsd() => (long)(options.Value.DailyLimitUsd * MicroUsdPerUsd);
}
