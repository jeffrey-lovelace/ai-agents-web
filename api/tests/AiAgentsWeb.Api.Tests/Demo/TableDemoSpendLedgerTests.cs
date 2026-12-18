using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Azure;
using Azure.Data.Tables;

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

        await new TableDemoSpendLedger(table).AddAsync(Day, Usage, 3_053, CancellationToken);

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

        await ledger.AddAsync(Day, Usage, 3_053, CancellationToken);
        await ledger.AddAsync(Day, Usage, 1_000, CancellationToken);

        Assert.Equal(4_053, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
        Assert.Equal(0, await ledger.GetSpentMicroUsdAsync(Day.AddDays(1), CancellationToken));
    }

    [Fact]
    public async Task Row_added_by_another_call_first_is_read_and_added_to()
    {
        var table = new FakeTableClient { FailuresLeft = 1, FailureStatus = 409 };

        await new TableDemoSpendLedger(table).AddAsync(Day, Usage, 1_000, CancellationToken);

        Assert.Equal(0, table.FailuresLeft);
        Assert.Equal(1_000, Assert.Single(table.Rows.Values).GetInt64("CostMicroUsd"));
    }

    [Fact]
    public async Task Row_changed_by_another_call_since_it_was_read_is_read_again()
    {
        var table = new FakeTableClient();
        var ledger = new TableDemoSpendLedger(table);
        await ledger.AddAsync(Day, Usage, 500, CancellationToken);
        table.FailuresLeft = 1;
        table.FailureStatus = 412;

        await ledger.AddAsync(Day, Usage, 1_000, CancellationToken);

        Assert.Equal(0, table.FailuresLeft);
        Assert.Equal(1_500, await ledger.GetSpentMicroUsdAsync(Day, CancellationToken));
    }

    [Fact]
    public async Task Gives_up_after_the_last_attempt()
    {
        var table = new FakeTableClient { FailuresLeft = TableDemoSpendLedger.MaxAttempts, FailureStatus = 409 };

        var exception = await Assert.ThrowsAsync<RequestFailedException>(
            () => new TableDemoSpendLedger(table).AddAsync(Day, Usage, 1_000, CancellationToken));

        Assert.Equal(409, exception.Status);
    }

    [Fact]
    public async Task Other_storage_errors_are_not_retried()
    {
        var table = new FakeTableClient { FailuresLeft = 2, FailureStatus = 403 };

        await Assert.ThrowsAsync<RequestFailedException>(
            () => new TableDemoSpendLedger(table).AddAsync(Day, Usage, 1_000, CancellationToken));
        Assert.Equal(1, table.FailuresLeft);
    }

    /// <summary>Rows in memory, with ETags, and writes that fail on demand as if another call got there first.</summary>
    private sealed class FakeTableClient : TableClient
    {
        public Dictionary<(string, string), TableEntity> Rows { get; } = [];

        public int FailuresLeft { get; set; }

        public int FailureStatus { get; set; }

        public override Task<NullableResponse<T>> GetEntityIfExistsAsync<T>(
            string partitionKey, string rowKey, IEnumerable<string>? select = null, CancellationToken cancellationToken = default)
        {
            NullableResponse<T> response = Rows.TryGetValue((partitionKey, rowKey), out var row)
                ? Response.FromValue((T)(object)Copy(row), null!)
                : new MissingRow<T>();
            return Task.FromResult(response);
        }

        public override Task<Response> AddEntityAsync<T>(T entity, CancellationToken cancellationToken = default)
        {
            var row = (TableEntity)(object)entity;
            FailIfAsked();
            if (!Rows.TryAdd((row.PartitionKey, row.RowKey), Stamped(row)))
            {
                throw new RequestFailedException(409, "Exists.");
            }

            return Task.FromResult<Response>(null!);
        }

        public override Task<Response> UpdateEntityAsync<T>(
            T entity, ETag ifMatch, TableUpdateMode mode = TableUpdateMode.Merge, CancellationToken cancellationToken = default)
        {
            var row = (TableEntity)(object)entity;
            FailIfAsked();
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
