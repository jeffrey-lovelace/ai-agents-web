using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>
/// Deletes, at start and then daily, the counts of conversations that ended. Several instances can do it at the same
/// time.
/// </summary>
public sealed partial class ConversationRetentionWorker(
    CounterTable table, TimeProvider timeProvider, ILogger<ConversationRetentionWorker> logger) : BackgroundService
{
    // The longest that Agents:ConversationMinutes allows. A row changes only after its conversation was issued, so one
    // unchanged for this long belongs to a conversation that nobody can continue.
    private static readonly TimeSpan LongestConversation = TimeSpan.FromDays(1);

    private static readonly TimeSpan Interval = TimeSpan.FromDays(1);

    public async Task DeleteEndedAsync(CancellationToken cancellationToken)
    {
        try
        {
            var count = await table.DeleteUnchangedSinceAsync(
                TableUsageStore.ConversationPrefix, timeProvider.GetUtcNow() - LongestConversation, cancellationToken);
            LogDeleted(count);
        }
        catch (SpendLedgerException exception)
        {
            // It waits for the next day: an exception that leaves a background service stops the app.
            LogFailed(exception.Message);
        }
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(Interval, timeProvider);
        do
        {
            await DeleteEndedAsync(stoppingToken);
        }
        while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    [LoggerMessage(LogLevel.Information, "Deleted the counts of {Count} ended conversations.")]
    private partial void LogDeleted(int count);

    [LoggerMessage(LogLevel.Error, "Could not delete the counts of ended conversations: {Reason}")]
    private partial void LogFailed(string reason);
}
