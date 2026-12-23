using System.Globalization;
using Azure;
using Azure.Data.Tables;

namespace AiAgentsWeb.Api.Funnel.Storage;

/// <summary>
/// One row per UTC day, language and source, partitioned by month, with one counter per event: at most 12 rows a
/// day. Rows are never inserted: the contact notice emails the owner on every InsertEntity of the storage
/// account (ADR 9), so this store only uses InsertOrMergeEntity and UpdateEntity.
/// </summary>
public sealed class TableFunnelCounterStore(TableClient tableClient, TimeSpan? longestWait = null)
    : IFunnelCounterStore, IDisposable
{
    public const int MaxAttempts = 8;

    // Calls of this instance take turns, so only another instance can make the ETag stale.
    private readonly SemaphoreSlim _turn = new(1, 1);

    // Bounded, so requests do not line up behind a slow table.
    private readonly TimeSpan _longestWait = longestWait ?? TimeSpan.FromSeconds(2);

    public async Task IncrementAsync(DateOnly day, FunnelEventRequest counted, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(counted);
        var (partitionKey, rowKey) = KeysOf(day, counted);

        if (!await _turn.WaitAsync(_longestWait, cancellationToken))
        {
            throw new TimeoutException("The counter was busy for too long.");
        }

        try
        {
            for (var attempt = 1; ; attempt++)
            {
                try
                {
                    await AddOneAsync(partitionKey, rowKey, counted.Event, cancellationToken);
                    return;
                }
                catch (RequestFailedException exception)
                    when (exception.Status == StatusCodes.Status412PreconditionFailed && attempt < MaxAttempts)
                {
                    // Another instance wrote the row since we read it: wait a random moment and add on top.
                    await Task.Delay(TimeSpan.FromMilliseconds(Random.Shared.Next(5, 20 * attempt)), cancellationToken);
                }
            }
        }
        finally
        {
            _turn.Release();
        }
    }

    public void Dispose() => _turn.Dispose();

    public static (string PartitionKey, string RowKey) KeysOf(DateOnly day, FunnelEventRequest counted)
    {
        ArgumentNullException.ThrowIfNull(counted);
        return (
            day.ToString("yyyy-MM", CultureInfo.InvariantCulture),
            string.Create(CultureInfo.InvariantCulture, $"{day:yyyy-MM-dd}_{counted.Language}_{counted.Source}"));
    }

    private async Task AddOneAsync(string partitionKey, string rowKey, string counter, CancellationToken cancellationToken)
    {
        var row = await ReadAsync(partitionKey, rowKey, cancellationToken);
        if (row is null)
        {
            // Merging no counter creates the row, and changes nothing if another instance created it first.
            await tableClient.UpsertEntityAsync(
                new TableEntity(partitionKey, rowKey), TableUpdateMode.Merge, cancellationToken);
            row = await ReadAsync(partitionKey, rowKey, cancellationToken)
                ?? throw new RequestFailedException(StatusCodes.Status404NotFound, "The counter row is missing.");
        }

        row[counter] = (row.GetInt64(counter) ?? 0) + 1;
        await tableClient.UpdateEntityAsync(row, row.ETag, TableUpdateMode.Replace, cancellationToken);
    }

    private async Task<TableEntity?> ReadAsync(string partitionKey, string rowKey, CancellationToken cancellationToken)
    {
        var response = await tableClient.GetEntityIfExistsAsync<TableEntity>(
            partitionKey, rowKey, cancellationToken: cancellationToken);
        return response.HasValue ? response.Value : null;
    }
}
