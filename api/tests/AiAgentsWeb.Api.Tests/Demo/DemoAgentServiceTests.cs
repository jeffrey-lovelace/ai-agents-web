using AiAgentsWeb.Api.Demo;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Azure;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class DemoAgentServiceTests : IDisposable
{
    // 30,000 input tokens x 0.825 + 400 output tokens x 4.95, in micro-USD.
    private const long WorstCaseCall = 26_730;

    private readonly InMemoryDemoSpendLedger _ledger = new();
    private readonly FakeDemoChatClient _chat = new();
    private readonly IOptions<DemoOptions> _options = Limits(dailyLimitUsd: 0.25m);

    private readonly DemoVisitorAllowance _allowance;

    public DemoAgentServiceTests() => _allowance = new DemoVisitorAllowance(_options);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    private static IOptions<DemoOptions> Limits(decimal dailyLimitUsd) => Options.Create(new DemoOptions
    {
        DailyLimitUsd = dailyLimitUsd,
        InputUsdPerMillionTokens = 0.825m,
        CachedInputUsdPerMillionTokens = 0.0825m,
        OutputUsdPerMillionTokens = 4.95m,
        VisitorConversationsPerDay = 1_000,
        VisitorMessagesPerDay = 10_000,
    });

    public void Dispose() => _allowance.Dispose();

    [Fact]
    public async Task Visitor_who_leaves_while_the_model_answers_is_still_charged_the_worst_case()
    {
        using var left = new CancellationTokenSource();
        _chat.Answer = async (_, token) =>
        {
            await left.CancelAsync();
            token.ThrowIfCancellationRequested();
            throw new InvalidOperationException("Unreachable.");
        };

        await Assert.ThrowsAnyAsync<OperationCanceledException>(
            () => Service().ReplyAsync(DemoRequests.First(), "1.1.1.1", left.Token));

        Assert.Equal(WorstCaseCall, await _ledger.GetSpentMicroUsdAsync(Today, CancellationToken));
    }

    [Fact]
    public async Task Reply_is_settled_even_when_the_visitor_has_left_by_then()
    {
        using var left = new CancellationTokenSource();
        _chat.Answer = async (_, _) =>
        {
            await left.CancelAsync();
            return new DemoCompletion("Hola", null, FakeDemoChatClient.Usage);
        };

        await Service().ReplyAsync(DemoRequests.First(), "1.1.1.1", left.Token);

        Assert.Equal(3_053, await _ledger.GetSpentMicroUsdAsync(Today, CancellationToken));
    }

    [Fact]
    public async Task Calls_at_the_same_time_cannot_pass_the_daily_limit_together()
    {
        // The limit is 250,000 micro-USD and a held call is 26,730, so 9 fit and the 10th would not.
        _chat.Answer = async (_, token) =>
        {
            await Task.Delay(100, token);
            return new DemoCompletion("Hola", null, FakeDemoChatClient.Usage);
        };
        var service = Service();

        var outcomes = await Task.WhenAll(Enumerable.Range(1, 20)
            .Select(visitor => service.ReplyAsync(DemoRequests.First(), $"10.0.0.{visitor}", CancellationToken)));

        Assert.Equal(9, outcomes.Count(outcome => outcome.Reply is not null));
        Assert.All(outcomes.Where(outcome => outcome.Reply is null), outcome => Assert.Same(DemoRefusal.DailyLimit, outcome.Refusal));
        Assert.Equal(9, _chat.Prompts.Count);
        Assert.Equal(9 * 3_053, await _ledger.GetSpentMicroUsdAsync(Today, CancellationToken));
    }

    [Fact]
    public async Task Of_two_first_calls_of_a_day_only_the_one_that_fits_reaches_the_model()
    {
        var table = new TableDemoSpendLedgerTests.FakeTableClient { ReadsAtOnce = 2 };
        // 29,000 micro-USD fit one held call, and not a second one even after the first settles at 3,053.
        var service = Service(new TableDemoSpendLedger(table), Limits(dailyLimitUsd: 0.029m));

        var outcomes = await Task.WhenAll(Enumerable.Range(1, 2)
            .Select(visitor => service.ReplyAsync(DemoRequests.First(), $"10.0.0.{visitor}", CancellationToken)));

        Assert.Single(outcomes, outcome => outcome.Reply is not null);
        Assert.Single(outcomes, outcome => outcome.Refusal == DemoRefusal.DailyLimit);
        Assert.Single(_chat.Prompts);
        Assert.Equal(3_053, Assert.Single(table.Rows.Values).GetInt64("CostMicroUsd"));
    }

    [Theory]
    [InlineData(503, false)]
    [InlineData(null, true)]
    public async Task First_call_of_a_day_whose_row_cannot_be_created_never_reaches_the_model(int? upsertStatus, bool loseUpserts)
    {
        var table = new TableDemoSpendLedgerTests.FakeTableClient
        {
            FailUpsertWith = upsertStatus is { } status ? new RequestFailedException(status, "Simulated.") : null,
            LoseUpserts = loseUpserts,
        };

        var outcome = await Service(new TableDemoSpendLedger(table))
            .ReplyAsync(DemoRequests.First(), "1.1.1.1", CancellationToken);

        Assert.Same(DemoRefusal.LedgerUnavailable, outcome.Refusal);
        Assert.Empty(_chat.Prompts);
    }

    private DemoAgentService Service(IDemoSpendLedger? ledger = null, IOptions<DemoOptions>? limits = null) => new(
        _chat, ledger ?? _ledger, new DemoPricing(limits ?? _options), _allowance, TimeProvider.System, _options, NullLogger<DemoAgentService>.Instance);
}
