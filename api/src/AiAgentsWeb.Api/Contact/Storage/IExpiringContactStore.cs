namespace AiAgentsWeb.Api.Contact.Storage;

public interface IExpiringContactStore
{
    /// <summary>
    /// Deletes the requests received before the cutoff and says how many it found. Deleting one that is already
    /// gone is not an error, so several instances can run this at the same time.
    /// </summary>
    Task<int> DeleteReceivedBeforeAsync(DateTimeOffset cutoff, CancellationToken cancellationToken);

    /// <summary>
    /// Leaves where the owner can see it when the last deletion succeeded, replacing the previous record.
    /// </summary>
    Task RecordRunAsync(RetentionRun run, CancellationToken cancellationToken);
}

public sealed record RetentionRun(DateTimeOffset RanAt, int Deleted, int Months);
