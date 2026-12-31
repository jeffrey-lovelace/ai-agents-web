using Azure;
using Azure.Core;
using Azure.Data.Tables;
using Azure.Identity;
using Microsoft.AspNetCore.Http;

namespace AiAgentsWeb.AgentCore;

/// <summary>
/// Rows of counts in Azure Table Storage. Several instances or calls may change one at once, so each update carries
/// the ETag it read and starts again when another write got there first. Every method throws
/// <see cref="SpendLedgerException"/> when the store fails.
/// </summary>
public sealed class CounterTable(TableClient tableClient)
{
    public const int MaxAttempts = 8;

    /// <summary>Builds its own client, which must not repeat a conditional write.</summary>
    public CounterTable(Uri tableServiceUri, string tableName, TokenCredential credential, TableClientOptions? options = null)
        : this(new TableClient(tableServiceUri, tableName, credential, WithoutRepeatedWrites(options ?? new TableClientOptions())))
    {
    }

    /// <summary>The row, or null when nothing was counted yet.</summary>
    public async Task<TableEntity?> FindAsync(CounterKey key, CancellationToken cancellationToken)
    {
        try
        {
            return await ReadAsync(key, cancellationToken);
        }
        catch (Exception exception) when (IsStoreFailure(exception, cancellationToken))
        {
            throw Failure(exception);
        }
    }

    /// <summary>Applies the change to the row; false from the change means the change is not written.</summary>
    public async Task<bool> UpdateAsync(CounterKey key, Func<TableEntity, bool> change, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(change);
        try
        {
            for (var attempt = 1; ; attempt++)
            {
                try
                {
                    return await WriteAsync(key, change, cancellationToken);
                }
                catch (RequestFailedException exception) when (IsLostRace(exception) && attempt < MaxAttempts)
                {
                    // Another call wrote the row since we read it: wait a random moment so the callers stop
                    // colliding, read it again and apply the change on top.
                    await Task.Delay(TimeSpan.FromMilliseconds(Random.Shared.Next(5, 20 * attempt)), cancellationToken);
                }
            }
        }
        catch (Exception exception) when (IsStoreFailure(exception, cancellationToken))
        {
            throw Failure(exception);
        }
    }

    /// <summary>
    /// Deletes the rows whose key starts with the prefix and that nobody changed since then, and says how many it
    /// found. Deleting one that is already gone is not an error.
    /// </summary>
    public async Task<int> DeleteUnchangedSinceAsync(string rowPrefix, DateTimeOffset cutoff, CancellationToken cancellationToken)
    {
        try
        {
            // Every key with the prefix sorts from it to the same text with its last character raised by one.
            var end = rowPrefix[..^1] + (char)(rowPrefix[^1] + 1);
            var unchanged = tableClient.QueryAsync<TableEntity>(
                TableClient.CreateQueryFilter(
                    $"RowKey ge {rowPrefix} and RowKey lt {end} and Timestamp lt {cutoff}"),
                select: ["PartitionKey", "RowKey"],
                cancellationToken: cancellationToken);

            var count = 0;
            await foreach (var row in unchanged)
            {
                await tableClient.DeleteEntityAsync(row.PartitionKey, row.RowKey, ETag.All, cancellationToken);
                count++;
            }

            return count;
        }
        catch (Exception exception) when (IsStoreFailure(exception, cancellationToken))
        {
            throw Failure(exception);
        }
    }

    private static TableClientOptions WithoutRepeatedWrites(TableClientOptions options)
    {
        options.RetryPolicy = new UnrepeatedConditionalWritePolicy();
        return options;
    }

    private async Task<bool> WriteAsync(CounterKey key, Func<TableEntity, bool> change, CancellationToken cancellationToken)
    {
        var row = await ReadAsync(key, cancellationToken) ?? await CreateAsync(key, cancellationToken);
        if (!change(row))
        {
            return false;
        }

        await tableClient.UpdateEntityAsync(row, row.ETag, TableUpdateMode.Replace, cancellationToken);
        return true;
    }

    // Never an insert: the contact notice emails the owner on every InsertEntity of the storage account. Merging
    // only the keys creates the row, and keeps what another call wrote if it created the row first.
    private async Task<TableEntity> CreateAsync(CounterKey key, CancellationToken cancellationToken)
    {
        await tableClient.UpsertEntityAsync(new TableEntity(key.Partition, key.Row), TableUpdateMode.Merge, cancellationToken);
        return await ReadAsync(key, cancellationToken)
            ?? throw new RequestFailedException(StatusCodes.Status404NotFound, "The row is missing.");
    }

    private async Task<TableEntity?> ReadAsync(CounterKey key, CancellationToken cancellationToken)
    {
        var response = await tableClient.GetEntityIfExistsAsync<TableEntity>(
            key.Partition, key.Row, cancellationToken: cancellationToken);
        return response.HasValue ? response.Value : null;
    }

    // Besides an answer with an error status: exhausted retries throw AggregateException, a body cut short
    // IOException, and a network timeout a cancellation the caller did not ask for.
    private static bool IsStoreFailure(Exception exception, CancellationToken cancellationToken) =>
        exception is RequestFailedException or AuthenticationFailedException or AggregateException or IOException
        || (exception is OperationCanceledException && !cancellationToken.IsCancellationRequested);

    // Only the status: the exception text of a failed request can quote the row.
    private static SpendLedgerException Failure(Exception exception) => new(
        $"The spend ledger failed with status {(exception as RequestFailedException)?.Status ?? 0}.", exception);

    // Another call wrote the row since we read it.
    private static bool IsLostRace(RequestFailedException exception) =>
        exception.Status == StatusCodes.Status412PreconditionFailed;
}
