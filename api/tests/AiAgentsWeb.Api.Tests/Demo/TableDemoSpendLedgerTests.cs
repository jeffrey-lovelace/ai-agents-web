using System.Net;
using System.Text;
using System.Text.Json.Nodes;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Azure;
using Azure.Core;
using Azure.Core.Pipeline;
using Azure.Data.Tables;
using Azure.Identity;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class TableDemoSpendLedgerTests
{
    private static readonly DateOnly Day = new(2026, 12, 18);
    private static readonly DemoTokenUsage Usage = new(4_000, 1_000, 100);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public void Day_is_one_row_in_the_partition_of_its_month()
    {
        Assert.Equal(("2026-12", "2026-12-18"), TableDemoSpendLedger.KeysOf(Day));
    }

    [Fact]
    public async Task First_call_of_the_day_adds_its_row()
    {
        var table = new FakeTableClient();

        await new TableDemoSpendLedger(table).SettleAsync(Day, 0, Usage, 3_053, CancellationToken);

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
        var ledger = new TableDemoSpendLedger(table);

        await ledger.SettleAsync(Day, 0, Usage, 3_053, CancellationToken);
        await ledger.SettleAsync(Day, 0, Usage, 1_000, CancellationToken);

        Assert.Equal(4_053, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
        Assert.Equal(0, await ledger.GetSpentMicroUsdAsync(Day.AddDays(1), CancellationToken));
    }

    [Fact]
    public async Task Reservation_written_by_another_call_while_this_one_creates_the_row_is_kept()
    {
        var table = new FakeTableClient();
        var ledger = new TableDemoSpendLedger(table);
        table.OnNextUpsert = () => ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken);

        Assert.True(await ledger.TryReserveAsync(Day, 4_000, 10_000, CancellationToken));

        Assert.Equal(10_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Row_with_no_cost_yet_reads_as_nothing_spent()
    {
        var table = new FakeTableClient();
        var ledger = new TableDemoSpendLedger(table);

        Assert.False(await ledger.TryReserveAsync(Day, 10_001, 10_000, CancellationToken));

        Assert.Equal(0, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
        Assert.True(await ledger.TryReserveAsync(Day, 10_000, 10_000, CancellationToken));
    }

    [Fact]
    public async Task Row_changed_by_another_call_since_it_was_read_is_read_again()
    {
        var table = new FakeTableClient();
        var ledger = new TableDemoSpendLedger(table);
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
        var table = new FakeTableClient { FailuresLeft = TableDemoSpendLedger.MaxAttempts, FailureStatus = 412 };

        var exception = await Assert.ThrowsAsync<DemoLedgerException>(
            () => new TableDemoSpendLedger(table).SettleAsync(Day, 0, Usage, 1_000, CancellationToken));

        Assert.Equal("The spend ledger failed with status 412.", exception.Message);
        Assert.IsType<RequestFailedException>(exception.InnerException);
    }

    [Fact]
    public async Task Other_storage_errors_are_not_retried()
    {
        var table = new FakeTableClient { FailuresLeft = 2, FailureStatus = 403 };

        await Assert.ThrowsAsync<DemoLedgerException>(
            () => new TableDemoSpendLedger(table).SettleAsync(Day, 0, Usage, 1_000, CancellationToken));
        Assert.Equal(1, table.FailuresLeft);
    }

    [Fact]
    public async Task Failed_sign_in_to_the_store_is_a_ledger_failure()
    {
        var table = new FakeTableClient { FailWith = new AuthenticationFailedException("secret detail") };

        var exception = await Assert.ThrowsAsync<DemoLedgerException>(
            () => new TableDemoSpendLedger(table).TryReserveAsync(Day, 1_000, 10_000, CancellationToken));

        Assert.DoesNotContain("secret detail", exception.Message, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Reading_failure_is_a_ledger_failure()
    {
        var table = new FakeTableClient { FailWith = new RequestFailedException(500, "Simulated.") };

        await Assert.ThrowsAsync<DemoLedgerException>(() => new TableDemoSpendLedger(table).GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Reservation_within_the_limit_is_held_and_one_beyond_it_is_refused_without_a_write()
    {
        var table = new FakeTableClient();
        var ledger = new TableDemoSpendLedger(table);

        Assert.True(await ledger.TryReserveAsync(Day, 6_000, 10_000, CancellationToken));
        Assert.False(await ledger.TryReserveAsync(Day, 4_001, 10_000, CancellationToken));
        Assert.True(await ledger.TryReserveAsync(Day, 4_000, 10_000, CancellationToken));

        Assert.Equal(10_000, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Reservation_that_loses_the_race_is_decided_again_against_the_new_total()
    {
        var table = new FakeTableClient();
        var ledger = new TableDemoSpendLedger(table);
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
        var ledger = new TableDemoSpendLedger(table);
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
        var ledger = new TableDemoSpendLedger(table);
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
        await Assert.ThrowsAsync<DemoLedgerException>(() => ledger.TryReserveAsync(Day, 2_000, 10_000, CancellationToken));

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
        await Assert.ThrowsAsync<DemoLedgerException>(() => ledger.SettleAsync(Day, 4_000, Usage, 1_000, CancellationToken));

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
        await Assert.ThrowsAsync<DemoLedgerException>(() => ledger.ReleaseAsync(Day, 4_000, CancellationToken));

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

    /// <summary>The real client with the options the API gives it, over a service in memory.</summary>
    private static TableDemoSpendLedger LedgerOver(HttpClient http)
    {
        var options = TableDemoSpendLedger.ClientOptions();
        options.Transport = new HttpClientTransport(http);
        options.Retry.NetworkTimeout = TimeSpan.FromMilliseconds(500);
        return new TableDemoSpendLedger(new TableClient(
            new Uri("https://account.table.core.windows.net"), "DemoSpend", new FixedCredential(), options));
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

    /// <summary>Rows in memory, with ETags, and writes that fail on demand as if another call got there first.</summary>
    internal sealed class FakeTableClient : TableClient
    {
        private readonly Lock _gate = new();
        private readonly TaskCompletionSource _everyoneRead = new(TaskCreationOptions.RunContinuationsAsynchronously);
        private int _reads;

        public Dictionary<(string, string), TableEntity> Rows { get; } = [];

        public int FailuresLeft { get; set; }

        public int FailureStatus { get; set; }

        /// <summary>Thrown by every call, for failures that are not a lost race.</summary>
        public Exception? FailWith { get; set; }

        /// <summary>Runs once before the next update is checked, as another call writing in between.</summary>
        public Action? OnNextUpdate { get; set; }

        /// <summary>No read is answered before this many have looked, as calls running at the same time.</summary>
        public int ReadsAtOnce { get; init; }

        /// <summary>Runs once before the next upsert is applied, as another call writing in between.</summary>
        public Func<Task>? OnNextUpsert { get; set; }

        public Exception? FailUpsertWith { get; set; }

        /// <summary>The upsert answers, and the row is still not there to read.</summary>
        public bool LoseUpserts { get; set; }

        public override async Task<NullableResponse<T>> GetEntityIfExistsAsync<T>(
            string partitionKey, string rowKey, IEnumerable<string>? select = null, CancellationToken cancellationToken = default)
        {
            if (FailWith is not null)
            {
                throw FailWith;
            }

            NullableResponse<T> response;
            lock (_gate)
            {
                response = Rows.TryGetValue((partitionKey, rowKey), out var row)
                    ? Response.FromValue((T)(object)Copy(row), null!)
                    : new MissingRow<T>();
                if (++_reads >= ReadsAtOnce)
                {
                    _everyoneRead.TrySetResult();
                }
            }

            await _everyoneRead.Task.WaitAsync(cancellationToken);
            return response;
        }

        public override async Task<Response> UpsertEntityAsync<T>(
            T entity, TableUpdateMode mode = TableUpdateMode.Merge, CancellationToken cancellationToken = default)
        {
            var row = (TableEntity)(object)entity;
            Assert.Equal(TableUpdateMode.Merge, mode);
            Assert.Equal(["PartitionKey", "RowKey"], row.Keys.Where(key => key != "odata.etag").Order());
            var interference = OnNextUpsert;
            OnNextUpsert = null;
            if (interference is not null)
            {
                await interference();
            }

            if (FailUpsertWith is not null)
            {
                throw FailUpsertWith;
            }

            if (LoseUpserts)
            {
                return null!;
            }

            lock (_gate)
            {
                // A merge keeps the properties it does not carry, and still gives the row a new ETag.
                var key = (row.PartitionKey, row.RowKey);
                Rows[key] = Stamped(Rows.GetValueOrDefault(key) ?? row);
            }

            return null!;
        }

        public override Task<Response> UpdateEntityAsync<T>(
            T entity, ETag ifMatch, TableUpdateMode mode = TableUpdateMode.Merge, CancellationToken cancellationToken = default)
        {
            var row = (TableEntity)(object)entity;
            using var gate = _gate.EnterScope();
            FailIfAsked();
            var interference = OnNextUpdate;
            OnNextUpdate = null;
            if (interference is not null)
            {
                interference();
                Rows[(row.PartitionKey, row.RowKey)] = Stamped(Rows[(row.PartitionKey, row.RowKey)]);
            }

            if (Rows[(row.PartitionKey, row.RowKey)].ETag != ifMatch)
            {
                throw new RequestFailedException(412, "Changed.");
            }

            Rows[(row.PartitionKey, row.RowKey)] = Stamped(row);
            return Task.FromResult<Response>(null!);
        }

        private void FailIfAsked()
        {
            if (FailuresLeft > 0)
            {
                FailuresLeft--;
                throw new RequestFailedException(FailureStatus, "Simulated.");
            }
        }

        private static TableEntity Stamped(TableEntity row)
        {
            var copy = Copy(row);
            copy.ETag = new ETag(Guid.NewGuid().ToString());
            return copy;
        }

        private static TableEntity Copy(TableEntity row) => new(row) { ETag = row.ETag };
    }

    private sealed class MissingRow<T> : NullableResponse<T>
    {
        public override bool HasValue => false;

        public override T Value => throw new InvalidOperationException("No row.");

        public override Response GetRawResponse() => null!;
    }
}
