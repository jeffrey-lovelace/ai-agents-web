using System.Net;
using System.Text;
using System.Text.Json.Nodes;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Azure;
using Azure.Core;
using Azure.Core.Pipeline;
using Azure.Data.Tables;
using Azure.Identity;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class TableSpendLedgerTests
{
    private static readonly DateOnly Day = new(2026, 12, 18);
    private static readonly TokenUsage Usage = new(4_000, 1_000, 100);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public void Day_is_one_row_in_the_partition_of_its_month()
    {
        Assert.Equal(new CounterKey("2026-12", "2026-12-18"), DemoSpendKey.Of(Day));
    }

    [Fact]
    public async Task First_call_of_the_day_adds_its_row()
    {
        var table = new FakeTableClient();

        await new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of).SettleAsync(Day, 0, Usage, 3_053, CancellationToken);

        var row = Assert.Single(table.Rows.Values);
        Assert.Equal(3_053, row.GetInt64("CostMicroUsd"));
        Assert.Equal(4_000, row.GetInt64("InputTokens"));
        Assert.Equal(1_000, row.GetInt64("CachedInputTokens"));
        Assert.Equal(100, row.GetInt64("OutputTokens"));
        Assert.Equal(1, row.GetInt64("Calls"));
    }

    [Fact]
    public async Task Later_calls_add_to_the_row_and_the_total_is_read_back()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);

        await ledger.SettleAsync(Day, 0, Usage, 3_053, CancellationToken);
        await ledger.SettleAsync(Day, 0, Usage, 1_000, CancellationToken);

        Assert.Equal(4_053, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
        Assert.Equal(0, await ledger.GetSpentMicroUsdAsync(Day.AddDays(1), CancellationToken));
    }

    [Fact]
    public async Task Reservation_written_by_another_call_while_this_one_creates_the_row_is_kept()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);
        table.OnNextUpsert = () => ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken);

        Assert.True(await ledger.TryReserveAsync(Day, 4_000, 10_000, CancellationToken));

        Assert.Equal(10_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Row_with_no_cost_yet_reads_as_nothing_spent()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);

        Assert.False(await ledger.TryReserveAsync(Day, 10_001, 10_000, CancellationToken));

        Assert.Equal(0, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
        Assert.True(await ledger.TryReserveAsync(Day, 10_000, 10_000, CancellationToken));
    }

    [Fact]
    public async Task Row_changed_by_another_call_since_it_was_read_is_read_again()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);
        await ledger.SettleAsync(Day, 0, Usage, 500, CancellationToken);
        table.FailuresLeft = 1;
        table.FailureStatus = 412;

        await ledger.SettleAsync(Day, 0, Usage, 1_000, CancellationToken);

        Assert.Equal(0, table.FailuresLeft);
        Assert.Equal(1_500, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Gives_up_after_the_last_attempt()
    {
        var table = new FakeTableClient { FailuresLeft = CounterTable.MaxAttempts, FailureStatus = 412 };

        var exception = await Assert.ThrowsAsync<SpendLedgerException>(
            () => new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of).SettleAsync(Day, 0, Usage, 1_000, CancellationToken));

        Assert.Equal("The spend ledger failed with status 412.", exception.Message);
        Assert.IsType<RequestFailedException>(exception.InnerException);
    }

    [Fact]
    public async Task Other_storage_errors_are_not_retried()
    {
        var table = new FakeTableClient { FailuresLeft = 2, FailureStatus = 403 };

        await Assert.ThrowsAsync<SpendLedgerException>(
            () => new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of).SettleAsync(Day, 0, Usage, 1_000, CancellationToken));
        Assert.Equal(1, table.FailuresLeft);
    }

    [Fact]
    public async Task Failed_sign_in_to_the_store_is_a_ledger_failure()
    {
        var table = new FakeTableClient { FailWith = new AuthenticationFailedException("secret detail") };

        var exception = await Assert.ThrowsAsync<SpendLedgerException>(
            () => new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of).TryReserveAsync(Day, 1_000, 10_000, CancellationToken));

        Assert.DoesNotContain("secret detail", exception.Message, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Reading_failure_is_a_ledger_failure()
    {
        var table = new FakeTableClient { FailWith = new RequestFailedException(500, "Simulated.") };

        await Assert.ThrowsAsync<SpendLedgerException>(() => new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of).GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Reservation_within_the_limit_is_held_and_one_beyond_it_is_refused_without_a_write()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);

        Assert.True(await ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken));
        Assert.False(await ledger.TryReserveAsync(Day, 4_001, 10_000, CancellationToken));
        Assert.True(await ledger.TryReserveAsync(Day, 4_000, 10_000, CancellationToken));

        Assert.Equal(10_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Reservation_that_loses_the_race_is_decided_again_against_the_new_total()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);
        await ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken);
        table.OnNextUpdate = () => table.Rows.Values.Single()["CostMicroUsd"] = 9_000L;

        var reserved = await ledger.TryReserveAsync(Day, 2_000, 10_000, CancellationToken);

        Assert.False(reserved);
        Assert.Equal(9_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Settling_replaces_the_reservation_with_the_real_cost()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);
        await ledger.TryReserveAsync(Day, 26_730, 250_000, CancellationToken);

        await ledger.SettleAsync(Day, 26_730, Usage, 3_053, CancellationToken);

        var row = Assert.Single(table.Rows.Values);
        Assert.Equal(3_053, row.GetInt64("CostMicroUsd"));
        Assert.Equal(1, row.GetInt64("Calls"));
    }

    [Fact]
    public async Task Releasing_gives_the_reservation_back_without_counting_a_call()
    {
        var table = new FakeTableClient();
        var ledger = new TableSpendLedger(new CounterTable(table), DemoSpendKey.Of);
        await ledger.TryReserveAsync(Day, 26_730, 250_000, CancellationToken);

        await ledger.ReleaseAsync(Day, 26_730, CancellationToken);

        var row = Assert.Single(table.Rows.Values);
        Assert.Equal(0, row.GetInt64("CostMicroUsd"));
        Assert.Null(row.GetInt64("Calls"));
    }

    // The contact notice emails the owner on InsertEntity, which the Table service runs for a POST. This runs the
    // real client, so it fails if the ledger or the SDK ever starts inserting.
    [Fact]
    public async Task First_reservation_of_the_day_never_sends_the_request_of_an_insert()
    {
        using var service = new RecordingTableService();
        using var http = new HttpClient(service);
        var ledger = LedgerOver(http);

        Assert.True(await ledger.TryReserveAsync(Day, 1_000, 10_000, CancellationToken));

        // Read, InsertOrMergeEntity (PATCH without If-Match), read, UpdateEntity (PUT with If-Match).
        Assert.Equal(["GET", "PATCH", "GET", "PUT If-Match"], service.Requests);
    }

    public enum LostAnswer
    {
        ServiceUnavailable,
        ConnectionDropped,
        TimedOut,
    }

    [Theory]
    [InlineData(LostAnswer.ServiceUnavailable)]
    [InlineData(LostAnswer.ConnectionDropped)]
    [InlineData(LostAnswer.TimedOut)]
    public async Task Reservation_that_was_written_but_not_confirmed_fails_and_is_held_once(LostAnswer lost)
    {
        using var service = new RecordingTableService();
        using var http = new HttpClient(service);
        var ledger = LedgerOver(http);
        await ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken);

        service.LoseNextWrite = lost;
        await Assert.ThrowsAsync<SpendLedgerException>(() => ledger.TryReserveAsync(Day, 2_000, 10_000, CancellationToken));

        Assert.Equal(8_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Theory]
    [InlineData(LostAnswer.ServiceUnavailable)]
    [InlineData(LostAnswer.ConnectionDropped)]
    [InlineData(LostAnswer.TimedOut)]
    public async Task Settlement_that_was_written_but_not_confirmed_is_applied_once(LostAnswer lost)
    {
        using var service = new RecordingTableService();
        using var http = new HttpClient(service);
        var ledger = LedgerOver(http);
        await ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken);

        service.LoseNextWrite = lost;
        await Assert.ThrowsAsync<SpendLedgerException>(() => ledger.SettleAsync(Day, 4_000, Usage, 1_000, CancellationToken));

        Assert.Equal(3_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Theory]
    [InlineData(LostAnswer.ServiceUnavailable)]
    [InlineData(LostAnswer.ConnectionDropped)]
    [InlineData(LostAnswer.TimedOut)]
    public async Task Release_that_was_written_but_not_confirmed_is_applied_once(LostAnswer lost)
    {
        using var service = new RecordingTableService();
        using var http = new HttpClient(service);
        var ledger = LedgerOver(http);
        await ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken);

        service.LoseNextWrite = lost;
        await Assert.ThrowsAsync<SpendLedgerException>(() => ledger.ReleaseAsync(Day, 4_000, CancellationToken));

        Assert.Equal(2_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Reads_are_still_retried_by_the_client()
    {
        using var service = new RecordingTableService { UnavailableReads = 1 };
        using var http = new HttpClient(service);

        Assert.Equal(0, await LedgerOver(http).GetSpentMicroUsdAsync(Day, CancellationToken));

        Assert.Equal(["GET", "GET"], service.Requests);
    }

    /// <summary>Built as the API builds it, with the real client, over a service in memory.</summary>
    private static TableSpendLedger LedgerOver(HttpClient http)
    {
        var options = new TableClientOptions { Transport = new HttpClientTransport(http) };
        options.Retry.NetworkTimeout = TimeSpan.FromMilliseconds(500);
        return new TableSpendLedger(
            new CounterTable(new Uri("https://account.table.core.windows.net"), "DemoSpend", new FixedCredential(), options), DemoSpendKey.Of);
    }

    private sealed class FixedCredential : TokenCredential
    {
        public override AccessToken GetToken(TokenRequestContext requestContext, CancellationToken cancellationToken) =>
            new("token", DateTimeOffset.MaxValue);

        public override ValueTask<AccessToken> GetTokenAsync(
            TokenRequestContext requestContext, CancellationToken cancellationToken) =>
            ValueTask.FromResult(GetToken(requestContext, cancellationToken));
    }

    /// <summary>One row behind the wire, with its ETag, so a write sent twice is answered as the service would.</summary>
    private sealed class RecordingTableService : HttpMessageHandler
    {
        private JsonObject? _row;
        private int _version;

        public List<string> Requests { get; } = [];

        public int UnavailableReads { get; set; }

        /// <summary>The next conditional update is committed, and its answer never reaches the client.</summary>
        public LostAnswer? LoseNextWrite { get; set; }

        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            var method = request.Method.Method;
            var conditional = request.Headers.TryGetValues("If-Match", out var ifMatch);
            Requests.Add(conditional ? $"{method} If-Match" : method);

            if (request.Method == HttpMethod.Get)
            {
                return Read();
            }

            if (conditional && ifMatch!.Single() != ETagOfRow())
            {
                return Json(HttpStatusCode.PreconditionFailed, """{"odata.error":{"code":"UpdateConditionNotSatisfied"}}""");
            }

            // The merge upsert carries only the keys, so it leaves an existing row's values alone.
            var body = JsonNode.Parse(await request.Content!.ReadAsStringAsync(cancellationToken))!.AsObject();
            _row = conditional ? body : _row ?? body;
            _version++;

            var lost = conditional ? LoseNextWrite : null;
            if (lost is null)
            {
                return new HttpResponseMessage(HttpStatusCode.NoContent);
            }

            LoseNextWrite = null;
            if (lost == LostAnswer.TimedOut)
            {
                await Task.Delay(Timeout.InfiniteTimeSpan, cancellationToken);
            }

            return lost == LostAnswer.ConnectionDropped
                ? throw new HttpRequestException("The connection was closed.")
                : new HttpResponseMessage(HttpStatusCode.ServiceUnavailable);
        }

        private HttpResponseMessage Read()
        {
            if (UnavailableReads > 0)
            {
                UnavailableReads--;
                return new HttpResponseMessage(HttpStatusCode.ServiceUnavailable);
            }

            if (_row is null)
            {
                return Json(HttpStatusCode.NotFound, """{"odata.error":{"code":"ResourceNotFound"}}""");
            }

            var row = _row.DeepClone();
            row["odata.etag"] = ETagOfRow();
            return Json(HttpStatusCode.OK, row.ToJsonString());
        }

        private string ETagOfRow() => $"W/\"{_version}\"";

        private static HttpResponseMessage Json(HttpStatusCode status, string body) =>
            new(status) { Content = new StringContent(body, Encoding.UTF8, "application/json") };
    }
}
