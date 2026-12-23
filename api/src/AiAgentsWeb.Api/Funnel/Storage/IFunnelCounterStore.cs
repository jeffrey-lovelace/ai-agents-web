namespace AiAgentsWeb.Api.Funnel.Storage;

public interface IFunnelCounterStore
{
    /// <summary>Adds one to the counter of the event, on that day, for its language and source.</summary>
    Task IncrementAsync(DateOnly day, FunnelEventRequest counted, CancellationToken cancellationToken);
}
