using System.Collections.Concurrent;
using AiAgentsWeb.Api.Demo.Agent;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>Local development and tests only: everything is lost on restart.</summary>
public sealed class InMemoryDemoSpendLedger : IDemoSpendLedger
{
    private readonly ConcurrentDictionary<DateOnly, long> _spent = new();

    public Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken) =>
        Task.FromResult(_spent.GetValueOrDefault(day));

    public Task AddAsync(DateOnly day, DemoTokenUsage usage, long costMicroUsd, CancellationToken cancellationToken)
    {
        _spent.AddOrUpdate(day, costMicroUsd, (_, spent) => spent + costMicroUsd);
        return Task.CompletedTask;
    }
}
