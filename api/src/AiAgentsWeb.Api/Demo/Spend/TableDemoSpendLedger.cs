using System.Globalization;
using AiAgentsWeb.Api.Demo.Agent;
using Azure;
using Azure.Data.Tables;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>
/// One row per UTC day in Azure Table Storage, partitioned by month. Several instances or calls may add at once,
/// so each update carries the ETag it read and starts again when another write got there first.
/// </summary>
public sealed class TableDemoSpendLedger(TableClient tableClient) : IDemoSpendLedger
{
    public const int MaxAttempts = 5;

    private const string InputTokens = nameof(DemoTokenUsage.InputTokens);
    private const string CachedInputTokens = nameof(DemoTokenUsage.CachedInputTokens);
    private const string OutputTokens = nameof(DemoTokenUsage.OutputTokens);
    private const string CostMicroUsd = nameof(CostMicroUsd);
    private const string Calls = nameof(Calls);

    public async Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken)
    {
        var row = await ReadAsync(day, cancellationToken);
        return row?.GetInt64(CostMicroUsd) ?? 0;
    }

    public async Task AddAsync(DateOnly day, DemoTokenUsage usage, long costMicroUsd, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(usage);

        for (var attempt = 1; ; attempt++)
        {
            try
            {
                await WriteAsync(day, usage, costMicroUsd, cancellationToken);
                return;
            }
            catch (RequestFailedException exception) when (IsLostRace(exception) && attempt < MaxAttempts)
            {
                // Another call wrote the row since we read it: read it again and add on top.
            }
        }
    }

    public static (string PartitionKey, string RowKey) KeysOf(DateOnly day) =>
        (day.ToString("yyyy-MM", CultureInfo.InvariantCulture), day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture));

    private async Task WriteAsync(DateOnly day, DemoTokenUsage usage, long costMicroUsd, CancellationToken cancellationToken)
    {
        var row = await ReadAsync(day, cancellationToken);
        if (row is null)
        {
            var (partitionKey, rowKey) = KeysOf(day);
            row = new TableEntity(partitionKey, rowKey);
            Add(row, usage, costMicroUsd);
            await tableClient.AddEntityAsync(row, cancellationToken);
            return;
        }

        Add(row, usage, costMicroUsd);
        await tableClient.UpdateEntityAsync(row, row.ETag, TableUpdateMode.Replace, cancellationToken);
    }

    private async Task<TableEntity?> ReadAsync(DateOnly day, CancellationToken cancellationToken)
    {
        var (partitionKey, rowKey) = KeysOf(day);
        var response = await tableClient.GetEntityIfExistsAsync<TableEntity>(
            partitionKey, rowKey, cancellationToken: cancellationToken);
        return response.HasValue ? response.Value : null;
    }

    private static void Add(TableEntity row, DemoTokenUsage usage, long costMicroUsd)
    {
        row[InputTokens] = (row.GetInt64(InputTokens) ?? 0) + usage.InputTokens;
        row[CachedInputTokens] = (row.GetInt64(CachedInputTokens) ?? 0) + usage.CachedInputTokens;
        row[OutputTokens] = (row.GetInt64(OutputTokens) ?? 0) + usage.OutputTokens;
        row[CostMicroUsd] = (row.GetInt64(CostMicroUsd) ?? 0) + costMicroUsd;
        row[Calls] = (row.GetInt64(Calls) ?? 0) + 1;
    }

    // 409: another call added the day's row first. 412: another call updated it since we read it.
    private static bool IsLostRace(RequestFailedException exception) =>
        exception.Status is StatusCodes.Status409Conflict or StatusCodes.Status412PreconditionFailed;
}
