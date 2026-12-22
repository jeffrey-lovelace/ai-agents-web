using AiAgentsWeb.Api.Funnel.Storage;
using Azure;
using Azure.Identity;

namespace AiAgentsWeb.Api.Funnel;

public static partial class FunnelEndpoints
{
    public const string RateLimitPolicy = "funnel";

    public static IEndpointRouteBuilder MapFunnelEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/api/funnel", CountAsync)
            .RequireRateLimiting(RateLimitPolicy);

        return endpoints;
    }

    private static async Task<IResult> CountAsync(
        FunnelEventRequest request,
        IFunnelCounterStore store,
        TimeProvider timeProvider,
        ILoggerFactory loggers,
        CancellationToken cancellationToken)
    {
        var day = DateOnly.FromDateTime(timeProvider.GetUtcNow().UtcDateTime);
        try
        {
            await store.IncrementAsync(day, request, cancellationToken);
        }
        // After its retries, the client throws AggregateException for a timeout or a refused connection.
        catch (Exception exception) when (exception is RequestFailedException or AuthenticationFailedException
            or AggregateException or TimeoutException)
        {
            // A lost count is not the visitor's problem. Only the status: the exception text can quote the row.
            LogCountLost(loggers.CreateLogger(typeof(FunnelEndpoints)), (exception as RequestFailedException)?.Status ?? 0);
        }

        return TypedResults.NoContent();
    }

    [LoggerMessage(LogLevel.Warning, "A funnel count was lost: the store failed with status {Status}.")]
    private static partial void LogCountLost(ILogger logger, int status);
}
