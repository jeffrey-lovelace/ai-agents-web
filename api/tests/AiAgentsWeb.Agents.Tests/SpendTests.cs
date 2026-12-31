using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;
using AiAgentsWeb.Agents.Models;

namespace AiAgentsWeb.Agents.Tests;

public sealed class SpendTests : IDisposable
{
    // Prices for a prompt of up to this many tokens; a longer one costs twice as much.
    private const int LongContextTokens = 272_000;

    private readonly AgentsApp _app = new();
    private readonly TestAgent _agent = new("Taller Uno", "La revisión cuesta 15 USD.");

    public SpendTests() => _app.With(_agent);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public void Dispose() => _app.Dispose();

    [Fact]
    public async Task Answer_is_charged_at_what_the_provider_reports()
    {
        using var client = await _app.OpenAsync(_agent);

        await AgentsApp.AskAsync(client, _agent, "Hola");

        // 1,000 cached x 0.01 + 2,000 written x 0.125 + 60 output x 0.50 = 10 + 250 + 30.
        Assert.Equal(290, await _app.SpentAsync(_agent));
    }

    [Fact]
    public async Task Calls_at_the_same_time_cannot_pass_the_daily_limit_together()
    {
        // Room for a few worst cases, and not for all the calls.
        _app.Setting("Agents:DailyLimitUsd", "0.002");
        var release = new TaskCompletionSource();
        _app.OpenAi.Respond = async _ =>
        {
            await release.Task;
            return StubOpenAi.Answer("Hola");
        };
        using var client = await _app.OpenAsync(_agent);

        var calls = Enumerable.Range(0, 12)
            .Select(_ => AgentsApp.SendAsync(client, _agent, AgentsApp.Next(null, "Hola"))).ToList();
        while (calls.Count(call => call.IsCompleted) + _app.OpenAi.Calls.Count < calls.Count)
        {
            await Task.Delay(10, CancellationToken);
        }

        Assert.InRange(await _app.SpentAsync(_agent), 1, 2_000);
        Assert.InRange(_app.OpenAi.Calls.Count, 1, 11);
        release.SetResult();
        var responses = await Task.WhenAll(calls);
        Assert.Equal(_app.OpenAi.Calls.Count, responses.Count(response => response.StatusCode == HttpStatusCode.OK));

        var refused = responses.First(response => response.StatusCode == HttpStatusCode.ServiceUnavailable);
        var problem = await refused.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("daily_limit", problem.GetProperty("code").GetString());
        Assert.Contains(_agent.Contact, problem.GetProperty("detail").GetString(), StringComparison.Ordinal);
    }

    [Theory]
    [InlineData(HttpStatusCode.Unauthorized, false)]
    [InlineData(HttpStatusCode.TooManyRequests, false)]
    [InlineData(HttpStatusCode.InternalServerError, true)]
    public async Task Failed_call_gives_the_handoff_and_is_charged_only_if_the_model_may_have_run(HttpStatusCode status, bool charged)
    {
        _app.OpenAi.Respond = _ => Task.FromResult(StubOpenAi.Json(status, "{}"));
        using var client = await _app.OpenAsync(_agent);

        using var response = await AgentsApp.SendAsync(client, _agent, AgentsApp.Next(null, "Hola"));

        Assert.Equal(HttpStatusCode.BadGateway, response.StatusCode);
        Assert.Contains(_agent.Contact, await response.Content.ReadAsStringAsync(CancellationToken), StringComparison.Ordinal);
        Assert.Equal(charged, await _app.SpentAsync(_agent) > 0);
    }

    [Fact]
    public async Task Provider_that_does_not_answer_in_time_gives_the_handoff_and_stays_charged()
    {
        _app.Setting("Agents:TimeoutSeconds", "1");
        _app.OpenAi.Respond = async token =>
        {
            await Task.Delay(Timeout.Infinite, token);
            throw new InvalidOperationException("Unreachable.");
        };
        using var client = await _app.OpenAsync(_agent);

        using var response = await AgentsApp.SendAsync(client, _agent, AgentsApp.Next(null, "Hola"));

        Assert.Equal(HttpStatusCode.GatewayTimeout, response.StatusCode);
        Assert.True(await _app.SpentAsync(_agent) > 0);
    }

    [Theory]
    [InlineData("")]
    [InlineData("too long")]
    public async Task Answer_that_cannot_be_shown_is_a_failure_and_is_charged(string kind)
    {
        var text = kind.Length == 0 ? " " : new string('a', ChatMessage.MaxAgentTextLength + 1);
        _app.OpenAi.Respond = _ => Task.FromResult(StubOpenAi.Answer(text));
        using var client = await _app.OpenAsync(_agent);

        using var response = await AgentsApp.SendAsync(client, _agent, AgentsApp.Next(null, "Hola"));

        Assert.Equal(HttpStatusCode.BadGateway, response.StatusCode);
        Assert.Equal(290, await _app.SpentAsync(_agent));
    }

    [Fact]
    public void Largest_request_is_within_its_bound_and_below_the_long_context_price()
    {
        const char ThreeBytes = '中';
        foreach (var (field, length) in new[] { ("businessName", 100), ("agentName", 100), ("handoffName", 100), ("handoffContact", 200), ("handoffHours", 200), ("outOfHoursMessage", 500) })
        {
            _agent.Configuration[field] = new string(ThreeBytes, length);
        }

        _agent.Configuration["neverPromise"] = JsonSerializer.SerializeToNode(
            Enumerable.Repeat(new string(ThreeBytes, AgentConfiguration.MaxNeverPromiseLength), AgentConfiguration.MaxNeverPromise));
        _agent.Information = new string(ThreeBytes, AgentDefinition.MaxInformationLength);
        var visitor = new ChatMessage { Role = ChatMessage.VisitorRole, Text = new string(ThreeBytes, ChatMessage.MaxVisitorTextLength) };
        var reply = ChatMessage.FromAgent(new string(ThreeBytes, ChatMessage.MaxAgentTextLength));
        ChatMessage[] messages = [.. Enumerable.Range(0, ChatRequestBody.MaxVisitorMessages - 1).SelectMany(_ => new[] { visitor, reply }), visitor];

        var prompt = new AgentPrompt(AgentDefinition.Parse(_agent.Files), messages, _app.Clock.Now, 400);

        var bytes = messages.Select(message => message.Text!).Append(prompt.Instructions).Append(prompt.Context).Sum(Encoding.UTF8.GetByteCount);
        Assert.InRange(prompt.InputTokenUpperBound, bytes, LongContextTokens);
    }

    [Fact]
    public void Worst_cost_takes_the_dearer_of_input_and_cache_write()
    {
        var prices = new TokenPrices(Input: 0.10m, CachedInput: 0.01m, CacheWrite: 0.125m, Output: 0.50m);

        Assert.Equal(12_700, prices.WorstCostMicroUsd(100_000, 400));
        Assert.Equal(20_200, (prices with { Input = 0.20m }).WorstCostMicroUsd(100_000, 400));
    }

    [Fact]
    public void Writing_to_the_cache_has_its_own_price()
    {
        var prices = new TokenPrices(Input: 0.10m, CachedInput: 0.01m, CacheWrite: 0.125m, Output: 0.50m);

        Assert.Equal(12_700, prices.CostMicroUsd(new TokenUsage(100_000, 0, 400, CacheWriteTokens: 100_000)));
        Assert.Equal(10_200, prices.CostMicroUsd(new TokenUsage(100_000, 0, 400)));
        Assert.Equal(12_500, prices.CostMicroUsd(new TokenUsage(100_000, 0, 0, CacheWriteTokens: 999_999)));
    }
}
