using AiAgentsWeb.Api.Demo.Agent;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>Local development and tests only: everything is lost on restart.</summary>
public sealed class InMemoryDemoSpendLedger : IDemoSpendLedger
{
    private readonly Lock _gate = new();
    private readonly Dictionary<DateOnly, long> _spent = [];

    public Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken)
    {
        lock (_gate)
        {
            return Task.FromResult(_spent.GetValueOrDefault(day));
        }
    }

    public Task<bool> TryReserveAsync(DateOnly day, long reserveMicroUsd, long limitMicroUsd, CancellationToken cancellationToken)
    {
        lock (_gate)
        {
            var spent = _spent.GetValueOrDefault(day);
            if (spent + reserveMicroUsd > limitMicroUsd)
            {
                return Task.FromResult(false);
            }

            _spent[day] = spent + reserveMicroUsd;
            return Task.FromResult(true);
        }
    }

    public Task SettleAsync(DateOnly day, long reservedMicroUsd, DemoTokenUsage usage, long costMicroUsd, CancellationToken cancellationToken) =>
        ReleaseAsync(day, reservedMicroUsd - costMicroUsd, cancellationToken);

    public Task ReleaseAsync(DateOnly day, long reservedMicroUsd, CancellationToken cancellationToken)
    {
        lock (_gate)
        {
            _spent[day] = _spent.GetValueOrDefault(day) - reservedMicroUsd;
        }

        return Task.CompletedTask;
    }
}
