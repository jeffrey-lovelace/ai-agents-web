using System.Text;
using AiAgentsWeb.AgentCore;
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
        MaxOutputTokens = 400,
    }));

    [Fact]
    public void Cached_tokens_are_charged_at_their_own_price()
    {
        // 1,000 x 0.825 + 3,000 x 0.0825 + 200 x 4.95 = 825 + 247.5 + 990, rounded up.
        Assert.Equal(2_063, Pricing.CostMicroUsd(new TokenUsage(4_000, 3_000, 200)));
    }

    [Fact]
    public void Cached_tokens_never_count_beyond_the_input()
    {
        Assert.Equal(Pricing.CostMicroUsd(new TokenUsage(100, 100, 0)), Pricing.CostMicroUsd(new TokenUsage(100, 500, 0)));
    }

    [Fact]
    public void Full_conversation_without_cache_costs_about_five_cents()
    {
        Assert.Equal(51_150, Pricing.CostMicroUsd(new TokenUsage(50_000, 0, 2_000)));
    }

    [Fact]
    public void Daily_limit_is_in_micro_dollars()
    {
        Assert.Equal(1_000_000, Pricing.DailyLimitMicroUsd());
    }

    [Theory]
    [InlineData('a')]
    [InlineData('中')]
    public void Reservation_is_never_below_the_real_cost_of_the_longest_request(char character)
    {
        var visitor = DemoRequests.Visitor(new string(character, DemoMessageRequest.MaxVisitorTextLength));
        var agent = DemoRequests.Agent(new string(character, DemoMessageRequest.MaxAgentTextLength));
        var prompt = new DemoPrompt(
            "es",
            [.. Enumerable.Range(0, DemoMessageRequest.MaxVisitorMessages).SelectMany(_ => new[] { agent, visitor })],
            [.. Enumerable.Repeat("wed-09:00", DemoMessageRequest.MaxFreeSlots)],
            400);

        // The most the provider can count: a token for every byte of everything that is sent.
        var body = FoundryDemoChatClient.Body(prompt, "demo-agent");
        var bytesSent = body["messages"]!.AsArray()
            .Sum(message => Encoding.UTF8.GetByteCount((string)message!["content"]!))
            + Encoding.UTF8.GetByteCount(body["response_format"]!.ToJsonString());

        Assert.True(prompt.InputTokenUpperBound >= bytesSent);
        Assert.True(Pricing.ReservationMicroUsd(prompt) >= Pricing.CostMicroUsd(new TokenUsage(bytesSent, 0, 400)));
    }
}
