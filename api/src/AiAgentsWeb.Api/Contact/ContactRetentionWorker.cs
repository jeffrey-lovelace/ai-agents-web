using AiAgentsWeb.Api.Contact.Storage;
using Azure;

namespace AiAgentsWeb.Api.Contact;

/// <summary>Deletes, at start and then daily, the contact requests older than the retention period.</summary>
public sealed partial class ContactRetentionWorker(
    IExpiringContactStore store,
    TimeProvider timeProvider,
    int months,
    ILogger<ContactRetentionWorker> logger) : BackgroundService
{
    private static readonly TimeSpan Interval = TimeSpan.FromDays(1);

    public async Task DeleteExpiredAsync(CancellationToken cancellationToken)
    {
        try
        {
            var now = timeProvider.GetUtcNow();
            var count = await store.DeleteReceivedBeforeAsync(now.AddMonths(-months), cancellationToken);
            await store.RecordRunAsync(new RetentionRun(now, count, months), cancellationToken);
            LogDeleted(count, months);
        }
        // Any failure waits for the next day: an exception that leaves a background service stops the API.
        catch (Exception exception) when (!cancellationToken.IsCancellationRequested)
        {
            // Only the kind of failure: its message can quote a row.
            LogFailed(exception.GetType().Name, (exception as RequestFailedException)?.Status ?? 0);
        }
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(Interval, timeProvider);
        do
        {
            await DeleteExpiredAsync(stoppingToken);
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    [LoggerMessage(LogLevel.Information, "Retention deleted {Count} contact requests older than {Months} months.")]
    private partial void LogDeleted(int count, int months);

    [LoggerMessage(LogLevel.Error, "Contact retention failed: {Failure}, status {Status}.")]
    private partial void LogFailed(string failure, int status);
}
