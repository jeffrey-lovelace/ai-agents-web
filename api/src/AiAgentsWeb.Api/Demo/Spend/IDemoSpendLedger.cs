using AiAgentsWeb.Api.Demo.Agent;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>What the demo agent spent each UTC day. Counts only, never conversation text.</summary>
public interface IDemoSpendLedger
{
    Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken);

    Task AddAsync(DateOnly day, DemoTokenUsage usage, long costMicroUsd, CancellationToken cancellationToken);
}
