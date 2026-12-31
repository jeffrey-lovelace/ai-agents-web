using System.Globalization;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo.Agent;
using Azure;
using Azure.Core;
using Azure.Data.Tables;
using Azure.Identity;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>
/// One row per UTC day in Azure Table Storage, partitioned by month. Several instances or calls may add at once,
/// so each update carries the ETag it read and starts again when another write got there first.
/// </summary>
public sealed class TableDemoSpendLedger(TableClient tableClient) : ISpendLedger
{
    public const int MaxAttempts = 8;

    private const string InputTokens = nameof(TokenUsage.InputTokens);
    private const string CachedInputTokens = nameof(TokenUsage.CachedInputTokens);
    private const string OutputTokens = nameof(TokenUsage.OutputTokens);
    private const string CostMicroUsd = nameof(CostMicroUsd);
    private const string Calls = nameof(Calls);

    /// <summary>Builds its own client, which must not repeat a conditional write.</summary>
    public TableDemoSpendLedger(Uri tableServiceUri, string tableName, TokenCredential credential, TableClientOptions? options = null)
        : this(new TableClient(tableServiceUri, tableName, credential, WithoutRepeatedWrites(options ?? new TableClientOptions())))
    {
    }

    public async Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken)
    {
        try
        {
            var row = await ReadAsync(day, cancellationToken);
            return row?.GetInt64(CostMicroUsd) ?? 0;
        }
        catch (Exception exception) when (IsStoreFailure(exception, cancellationToken))
        {
            throw Failure(exception);
        }
    }

    public Task<bool> TryReserveAsync(DateOnly day, long reserveMicroUsd, long limitMicroUsd, CancellationToken cancellationToken) =>
        UpdateAsync(day, row =>
        {
            var spent = row.GetInt64(CostMicroUsd) ?? 0;
            if (spent + reserveMicroUsd > limitMicroUsd)
            {
                return false;
            }

            row[CostMicroUsd] = spent + reserveMicroUsd;
            return true;
        }, cancellationToken);

    public async Task SettleAsync(
        DateOnly day, long reservedMicroUsd, TokenUsage usage, long costMicroUsd, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(usage);
        await UpdateAsync(day, row =>
        {
            row[CostMicroUsd] = (row.GetInt64(CostMicroUsd) ?? 0) + costMicroUsd - reservedMicroUsd;
            row[InputTokens] = (row.GetInt64(InputTokens) ?? 0) + usage.InputTokens;
            row[CachedInputTokens] = (row.GetInt64(CachedInputTokens) ?? 0) + usage.CachedInputTokens;
            row[OutputTokens] = (row.GetInt64(OutputTokens) ?? 0) + usage.OutputTokens;
            row[Calls] = (row.GetInt64(Calls) ?? 0) + 1;
            return true;
        }, cancellationToken);
    }

    public async Task ReleaseAsync(DateOnly day, long reservedMicroUsd, CancellationToken cancellationToken)
    {
        await UpdateAsync(day, row =>
        {
            row[CostMicroUsd] = (row.GetInt64(CostMicroUsd) ?? 0) - reservedMicroUsd;
            return true;
        }, cancellationToken);
    }

    private static TableClientOptions WithoutRepeatedWrites(TableClientOptions options)
    {
        options.RetryPolicy = new UnrepeatedConditionalWritePolicy();
        return options;
    }

    public static (string PartitionKey, string RowKey) KeysOf(DateOnly day) =>
        (day.ToString("yyyy-MM", CultureInfo.InvariantCulture), day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));

    /// <summary>Applies the change to the day's row; false from the change means the change is not written.</summary>
    private async Task<bool> UpdateAsync(DateOnly day, Func<TableEntity, bool> change, CancellationToken cancellationToken)
    {
        try
        {
            for (var attempt = 1; ; attempt++)
            {
                try
                {
                    return await WriteAsync(day, change, cancellationToken);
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

    private async Task<bool> WriteAsync(DateOnly day, Func<TableEntity, bool> change, CancellationToken cancellationToken)
    {
        var row = await ReadAsync(day, cancellationToken) ?? await CreateAsync(day, cancellationToken);
        if (!change(row))
        {
            return false;
        }

        await tableClient.UpdateEntityAsync(row, row.ETag, TableUpdateMode.Replace, cancellationToken);
        return true;
    }

    // Never an insert: the contact notice emails the owner on every InsertEntity of the storage account. Merging
    // only the keys creates the row, and keeps what another call wrote if it created the row first.
    private async Task<TableEntity> CreateAsync(DateOnly day, CancellationToken cancellationToken)
    {
        var (partitionKey, rowKey) = KeysOf(day);
        await tableClient.UpsertEntityAsync(new TableEntity(partitionKey, rowKey), TableUpdateMode.Merge, cancellationToken);
        return await ReadAsync(day, cancellationToken)
            ?? throw new RequestFailedException(StatusCodes.Status404NotFound, "The day's row is missing.");
    }

    private async Task<TableEntity?> ReadAsync(DateOnly day, CancellationToken cancellationToken)
    {
        var (partitionKey, rowKey) = KeysOf(day);
        var response = await tableClient.GetEntityIfExistsAsync<TableEntity>(
            partitionKey, rowKey, cancellationToken: cancellationToken);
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
