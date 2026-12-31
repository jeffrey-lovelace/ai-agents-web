using Azure.Data.Tables;

namespace AiAgentsWeb.AgentCore;

/// <summary>One row per UTC day, in the place that <paramref name="keyOf"/> gives it.</summary>
public sealed class TableSpendLedger(CounterTable table, Func<DateOnly, CounterKey> keyOf) : ISpendLedger
{
    private const string InputTokens = nameof(TokenUsage.InputTokens);
    private const string CachedInputTokens = nameof(TokenUsage.CachedInputTokens);
    private const string OutputTokens = nameof(TokenUsage.OutputTokens);
    private const string CostMicroUsd = nameof(CostMicroUsd);
    private const string Calls = nameof(Calls);

    public async Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken)
    {
        var row = await table.FindAsync(keyOf(day), cancellationToken);
        return row?.GetInt64(CostMicroUsd) ?? 0;
    }

    public Task<bool> TryReserveAsync(DateOnly day, long reserveMicroUsd, long limitMicroUsd, CancellationToken cancellationToken) =>
        table.UpdateAsync(keyOf(day), row =>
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
        await table.UpdateAsync(keyOf(day), row =>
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
        await table.UpdateAsync(keyOf(day), row =>
        {
            row[CostMicroUsd] = (row.GetInt64(CostMicroUsd) ?? 0) - reservedMicroUsd;
            return true;
        }, cancellationToken);
    }
}
