using System.Collections.Concurrent;

namespace AiAgentsWeb.Api.Funnel.Storage;

/// <summary>Local development and tests only: everything is lost on restart.</summary>
public sealed class InMemoryFunnelCounterStore : IFunnelCounterStore
{
    private readonly ConcurrentDictionary<(DateOnly Day, FunnelEventRequest Counted), long> _counts = new();

    public IReadOnlyDictionary<(DateOnly Day, FunnelEventRequest Counted), long> Counts => _counts;

    public Task IncrementAsync(DateOnly day, FunnelEventRequest counted, CancellationToken cancellationToken)
    {
        _counts.AddOrUpdate((day, counted), 1, (_, count) => count + 1);
        return Task.CompletedTask;
    }
}
