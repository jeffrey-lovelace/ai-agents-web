using AiAgentsWeb.Api.Demo;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class DemoPricingTests
{
    private static readonly DemoPricing Pricing = new(Options.Create(new DemoOptions
    {
        DailyLimitUsd = 1m,
        InputUsdPerMillionTokens = 0.825m,
        CachedInputUsdPerMillionTokens = 0.0825m,
        OutputUsdPerMillionTokens = 4.95m,
        WorstCaseInputTokens = 10_000,
        MaxOutputTokens = 400,
    }));

    [Fact]
    public void Cached_tokens_are_charged_at_their_own_price()
    {
        // 1,000 x 0.825 + 3,000 x 0.0825 + 200 x 4.95 = 825 + 247.5 + 990, rounded up.
        Assert.Equal(2_063, Pricing.CostMicroUsd(new DemoTokenUsage(4_000, 3_000, 200)));
    }

    [Fact]
    public void Cached_tokens_never_count_beyond_the_input()
    {
        Assert.Equal(Pricing.CostMicroUsd(new DemoTokenUsage(100, 100, 0)), Pricing.CostMicroUsd(new DemoTokenUsage(100, 500, 0)));
    }

    [Fact]
    public void Full_conversation_without_cache_costs_about_five_cents()
    {
        Assert.Equal(51_150, Pricing.CostMicroUsd(new DemoTokenUsage(50_000, 0, 2_000)));
    }

    [Fact]
    public void Worst_call_and_daily_limit_are_in_micro_dollars()
    {
        Assert.Equal(10_230, Pricing.WorstCaseCallMicroUsd());
        Assert.Equal(1_000_000, Pricing.DailyLimitMicroUsd());
    }
}
