using System.Net;
using AiAgentsWeb.Api.Demo;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Azure.Core;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class DemoAgentServiceTests : IDisposable
{
    private readonly InMemoryDemoSpendLedger _ledger = new();
    private readonly FakeDemoChatClient _chat = new();
    private readonly IOptions<DemoOptions> _options = OptionsWithDailyLimit(0.25m);

    private readonly DemoVisitorAllowance _allowance;

    public DemoAgentServiceTests() => _allowance = new DemoVisitorAllowance(_options);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static DateOnly Today => DateOnly.FromDateTime(DateTime.UtcNow);

    public void Dispose() => _allowance.Dispose();

    [Fact]
    public async Task Visitor_who_leaves_while_the_model_answers_is_still_charged_the_reservation()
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

        Assert.Equal(Reserved(DemoRequests.First()), await _ledger.GetSpentMicroUsdAsync(Today, CancellationToken));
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
        // Nothing settles until every call has reserved, so what fits is what runs at the same time.
        var fit = (int)(250_000 / Reserved(DemoRequests.First()));
        _chat.Answer = async (_, token) =>
        {
            await Task.Delay(100, token);
            return new DemoCompletion("Hola", null, FakeDemoChatClient.Usage);
        };
        var service = Service();

        // An ordinary first message holds under half a cent, so dev takes about fifty at once.
        Assert.InRange(fit, 45, 60);
        var outcomes = await Task.WhenAll(Enumerable.Range(1, 100)
            .Select(visitor => service.ReplyAsync(DemoRequests.First(), $"10.0.0.{visitor}", CancellationToken)));

        Assert.Equal(fit, outcomes.Count(outcome => outcome.Reply is not null));
        Assert.All(outcomes.Where(outcome => outcome.Reply is null), outcome => Assert.Same(DemoRefusal.DailyLimit, outcome.Refusal));
        Assert.Equal(fit, _chat.Prompts.Count);
        Assert.Equal(fit * 3_053, await _ledger.GetSpentMicroUsdAsync(Today, CancellationToken));
    }

    // Three full conversations with the longest visitor messages: all one visitor may send in a day.
    [Fact]
    public async Task A_day_of_filtered_prompts_from_one_visitor_stays_well_under_the_prod_limit()
    {
        var service = Service(FilteringClient(), OptionsWithDailyLimit(1m));

        for (var message = 0; message < 36; message++)
        {
            var request = DemoRequests.First() with { Messages = LongConversation((message % 12) + 1) };
            Assert.NotNull((await service.ReplyAsync(request, "1.1.1.1", CancellationToken)).Reply);
        }

        // A quarter of the 1 USD of prod.
        Assert.InRange(await _ledger.GetSpentMicroUsdAsync(Today, CancellationToken), 1, 250_000);
    }

    [Fact]
    public async Task Filtered_prompts_cannot_pass_the_daily_limit()
    {
        var service = Service(FilteringClient());
        var request = DemoRequests.First() with { Messages = LongConversation(12) };

        var outcomes = new List<DemoOutcome>();
        for (var visitor = 1; visitor <= 60; visitor++)
        {
            outcomes.Add(await service.ReplyAsync(request, $"10.0.0.{visitor}", CancellationToken));
        }

        Assert.Same(DemoRefusal.DailyLimit, outcomes[^1].Refusal);
        Assert.InRange(await _ledger.GetSpentMicroUsdAsync(Today, CancellationToken), 1, 250_000);
    }

    private long Reserved(DemoMessageRequest request) =>
        new DemoPricing(_options).ReservationMicroUsd(DemoPrompt.From(request, 400));

    private static IOptions<DemoOptions> OptionsWithDailyLimit(decimal usd) => Options.Create(new DemoOptions
    {
        DailyLimitUsd = usd,
        InputUsdPerMillionTokens = 0.825m,
        CachedInputUsdPerMillionTokens = 0.0825m,
        OutputUsdPerMillionTokens = 4.95m,
        VisitorConversationsPerDay = 1_000,
        VisitorMessagesPerDay = 10_000,
    });

    private static List<DemoChatMessage> LongConversation(int visitorMessages)
    {
        var text = new string('a', DemoMessageRequest.MaxVisitorTextLength);
        var reply = DemoCompletion.Filtered("es", usage: null).Reply;
        return [.. DemoRequests.WithVisitorMessages(visitorMessages).Messages!
            .Select(message => message with { Text = message.IsFromVisitor ? text : reply })];
    }

    private static FoundryDemoChatClient FilteringClient()
    {
#pragma warning disable CA2000 // Lives as long as the test; it holds no resources.
        var client = new HttpClient(new ContentFilterHandler());
#pragma warning restore CA2000
        var options = Options.Create(new DemoOptions { Endpoint = new Uri("https://ai-test.openai.azure.com/") });
        return new FoundryDemoChatClient(client, new StaticCredential(), options);
    }

    private DemoAgentService Service(IDemoChatClient? chatClient = null, IOptions<DemoOptions>? options = null)
    {
        options ??= _options;
        return new DemoAgentService(chatClient ?? _chat, _ledger, new DemoPricing(options), _allowance, TimeProvider.System, options,
            NullLogger<DemoAgentService>.Instance);
    }

    private sealed class ContentFilterHandler : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            Task.FromResult(new HttpResponseMessage(HttpStatusCode.BadRequest)
            {
                Content = new StringContent("""{"error":{"code":"content_filter"}}"""),
            });
    }

    private sealed class StaticCredential : TokenCredential
    {
        public override AccessToken GetToken(TokenRequestContext requestContext, CancellationToken cancellationToken) =>
            new("token", DateTimeOffset.MaxValue);

        public override ValueTask<AccessToken> GetTokenAsync(TokenRequestContext requestContext, CancellationToken cancellationToken) =>
            ValueTask.FromResult(GetToken(requestContext, cancellationToken));
    }
}
