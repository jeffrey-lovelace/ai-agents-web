using Azure;
using Azure.Data.Tables;

namespace AiAgentsWeb.Api.Tests.Demo;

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

    /// <summary>Which rows a query finds. The real filter is tried on what the real client sends.</summary>
    public Func<TableEntity, bool> QueryFinds { get; set; } = _ => false;

    public override AsyncPageable<T> QueryAsync<T>(
        string? filter = null, int? maxPerPage = null, IEnumerable<string>? select = null, CancellationToken cancellationToken = default)
    {
        if (FailWith is not null)
        {
            throw FailWith;
        }

        using var gate = _gate.EnterScope();
        var found = Rows.Values.Where(QueryFinds).Select(row => (T)(object)Copy(row)).ToList();
        return AsyncPageable<T>.FromPages([Page<T>.FromValues(found, null, null!)]);
    }

    public override Task<Response> DeleteEntityAsync(
        string partitionKey, string rowKey, ETag ifMatch = default, CancellationToken cancellationToken = default)
    {
        using var gate = _gate.EnterScope();
        Rows.Remove((partitionKey, rowKey));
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

internal sealed class MissingRow<T> : NullableResponse<T>
{
    public override bool HasValue => false;

    public override T Value => throw new InvalidOperationException("No row.");

    public override Response GetRawResponse() => null!;
}
