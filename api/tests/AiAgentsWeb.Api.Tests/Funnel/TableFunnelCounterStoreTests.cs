using System.Net;
using System.Text;
using AiAgentsWeb.Api.Funnel;
using AiAgentsWeb.Api.Funnel.Storage;
using Azure;
using Azure.Core.Pipeline;
using Azure.Data.Tables;

namespace AiAgentsWeb.Api.Tests.Funnel;

public sealed class TableFunnelCounterStoreTests
{
    private static readonly DateOnly Day = new(2026, 12, 22);
    private static readonly FunnelEventRequest Sent = new() { Event = "formSent", Language = "es", Source = "social" };

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public void Row_is_one_per_day_language_and_source_in_the_partition_of_its_month()
    {
        Assert.Equal(("2026-12", "2026-12-22_es_social"), TableFunnelCounterStore.KeysOf(Day, Sent));
    }

    [Fact]
    public async Task Events_of_one_day_language_and_source_share_a_row()
    {
        var table = new FakeTableClient();
        using var store = new TableFunnelCounterStore(table);

        await store.IncrementAsync(Day, Sent, CancellationToken);
        await store.IncrementAsync(Day, Sent, CancellationToken);
        await store.IncrementAsync(Day, Sent with { Event = "formStarted" }, CancellationToken);

        var row = Assert.Single(table.Rows.Values);
        Assert.Equal(2, row.GetInt64("formSent"));
        Assert.Equal(1, row.GetInt64("formStarted"));
    }

    [Fact]
    public async Task Calls_at_the_same_time_lose_no_count()
    {
        var table = new FakeTableClient();
        using var store = new TableFunnelCounterStore(table);

        await Task.WhenAll(Enumerable.Range(0, 50).Select(_ => store.IncrementAsync(Day, Sent, CancellationToken)));

        Assert.Equal(50, Assert.Single(table.Rows.Values).GetInt64("formSent"));
    }

    [Fact]
    public async Task Count_written_by_another_instance_in_between_is_kept()
    {
        var table = new FakeTableClient();
        using var store = new TableFunnelCounterStore(table);
        using var other = new TableFunnelCounterStore(table);
        await store.IncrementAsync(Day, Sent, CancellationToken);
        table.BeforeNextUpdate = () => other.IncrementAsync(Day, Sent, CancellationToken);

        await store.IncrementAsync(Day, Sent, CancellationToken);

        Assert.Equal(3, Assert.Single(table.Rows.Values).GetInt64("formSent"));
    }

    [Fact]
    public async Task Gives_up_after_the_last_attempt()
    {
        var table = new FakeTableClient { StaleUpdates = TableFunnelCounterStore.MaxAttempts };
        using var store = new TableFunnelCounterStore(table);

        var failure = await Assert.ThrowsAsync<RequestFailedException>(
            () => store.IncrementAsync(Day, Sent, CancellationToken));

        Assert.Equal(412, failure.Status);
        Assert.Equal(0, table.StaleUpdates);
    }

    [Fact]
    public async Task Count_that_waits_too_long_for_its_turn_is_dropped()
    {
        var table = new FakeTableClient();
        using var store = new TableFunnelCounterStore(table, TimeSpan.FromMilliseconds(20));
        await store.IncrementAsync(Day, Sent, CancellationToken);
        var release = new TaskCompletionSource();
        table.BeforeNextUpdate = () => release.Task;
        var slow = store.IncrementAsync(Day, Sent, CancellationToken);

        await Assert.ThrowsAsync<TimeoutException>(() => store.IncrementAsync(Day, Sent, CancellationToken));
        release.SetResult();
        await slow;

        Assert.Equal(2, Assert.Single(table.Rows.Values).GetInt64("formSent"));
    }

    // The contact notice emails the owner on InsertEntity, which the Table service runs for a POST. This runs the
    // real client, so it fails if the store or the SDK ever starts inserting.
    [Fact]
    public async Task Counting_never_sends_the_request_of_an_insert()
    {
        using var handler = new RecordingTableService();
        using var http = new HttpClient(handler);
        var options = new TableClientOptions { Transport = new HttpClientTransport(http) };
        using var store = new TableFunnelCounterStore(new TableClient(
            new Uri("https://account.table.core.windows.net"), "FunnelCounts", new FixedCredential(), options));

        await store.IncrementAsync(Day, Sent, CancellationToken);

        // Read, InsertOrMergeEntity (PATCH without If-Match), read, UpdateEntity (PUT with If-Match).
        Assert.Equal(["GET", "PATCH", "GET", "PUT If-Match"], handler.Requests);
    }

    private sealed class RecordingTableService : HttpMessageHandler
    {
        private bool _rowExists;

        public List<string> Requests { get; } = [];

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            var method = request.Method.Method;
            Requests.Add(request.Headers.Contains("If-Match") ? $"{method} If-Match" : method);

            if (request.Method != HttpMethod.Get)
            {
                _rowExists = true;
                return Task.FromResult(new HttpResponseMessage(HttpStatusCode.NoContent));
            }

            var response = new HttpResponseMessage(_rowExists ? HttpStatusCode.OK : HttpStatusCode.NotFound)
            {
                Content = new StringContent(
                    _rowExists
                        ? """{"odata.etag":"W/\"1\"","PartitionKey":"2026-12","RowKey":"2026-12-22_es_social"}"""
                        : """{"odata.error":{"code":"ResourceNotFound","message":{"value":"Missing."}}}""",
                    Encoding.UTF8,
                    "application/json"),
            };
            return Task.FromResult(response);
        }
    }

    private sealed class FakeTableClient : TableClient
    {
        private int _version;

        public Dictionary<(string, string), TableEntity> Rows { get; } = [];

        public int StaleUpdates { get; set; }

        /// <summary>Runs once before the next update is checked, as another instance writing in between.</summary>
        public Func<Task>? BeforeNextUpdate { get; set; }

        public override async Task<NullableResponse<T>> GetEntityIfExistsAsync<T>(
            string partitionKey, string rowKey, IEnumerable<string>? select = null, CancellationToken cancellationToken = default)
        {
            await Task.Yield();
            return Rows.TryGetValue((partitionKey, rowKey), out var row)
                ? Response.FromValue((T)(object)Copy(row), null!)
                : new MissingRow<T>();
        }

        public override Task<Response> UpsertEntityAsync<T>(
            T entity, TableUpdateMode mode = TableUpdateMode.Merge, CancellationToken cancellationToken = default)
        {
            var row = (TableEntity)(object)entity;
            Assert.Equal(TableUpdateMode.Merge, mode);
            if (!Rows.ContainsKey((row.PartitionKey, row.RowKey)))
            {
                Store(row);
            }

            return Task.FromResult<Response>(null!);
        }

        public override async Task<Response> UpdateEntityAsync<T>(
            T entity, ETag ifMatch, TableUpdateMode mode = TableUpdateMode.Merge, CancellationToken cancellationToken = default)
        {
            var row = (TableEntity)(object)entity;
            var interference = BeforeNextUpdate;
            BeforeNextUpdate = null;
            if (interference is not null)
            {
                await interference();
            }

            if (StaleUpdates > 0)
            {
                StaleUpdates--;
                throw new RequestFailedException(412, "Changed.");
            }

            if (Rows[(row.PartitionKey, row.RowKey)].ETag != ifMatch)
            {
                throw new RequestFailedException(412, "Changed.");
            }

            Store(row);
            return null!;
        }

        private void Store(TableEntity row)
        {
            var copy = Copy(row);
            copy.ETag = new ETag($"{++_version}");
            Rows[(row.PartitionKey, row.RowKey)] = copy;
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
