using AiAgentsWeb.Api.Demo.Agent;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>Turns token counts into money with the configured prices, in micro-USD so sums stay exact.</summary>
public sealed class DemoPricing(IOptions<DemoOptions> options)
{
    private const decimal MicroUsdPerUsd = 1_000_000m;

    public long CostMicroUsd(DemoTokenUsage usage)
    {
        ArgumentNullException.ThrowIfNull(usage);
        var settings = options.Value;
        var cached = Math.Min(usage.CachedInputTokens, usage.InputTokens);

        // Prices are per million tokens and the result is in millionths of a dollar, so the two cancel.
        var cost = ((usage.InputTokens - cached) * settings.InputUsdPerMillionTokens)
            + (cached * settings.CachedInputUsdPerMillionTokens)
            + (usage.OutputTokens * settings.OutputUsdPerMillionTokens);
        return (long)Math.Ceiling(cost);
    }

    /// <summary>The most one call can cost: the longest request, nothing cached, the longest answer.</summary>
    public long WorstCaseCallMicroUsd() =>
        CostMicroUsd(new DemoTokenUsage(options.Value.WorstCaseInputTokens, 0, options.Value.MaxOutputTokens));

    public long DailyLimitMicroUsd() => (long)(options.Value.DailyLimitUsd * MicroUsdPerUsd);
}
