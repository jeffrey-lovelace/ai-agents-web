using System.Collections.Concurrent;

namespace AiAgentsWeb.Api.Contact.Storage;

/// <summary>Local development and tests only: everything is lost on restart.</summary>
public sealed class InMemoryContactSubmissionStore : IContactSubmissionStore, IExpiringContactStore
{
    private readonly ConcurrentQueue<ContactSubmission> _submissions = new();

    public IReadOnlyCollection<ContactSubmission> Submissions => _submissions;

    public RetentionRun? LastRun { get; private set; }

    public Task SaveAsync(ContactSubmission submission, CancellationToken cancellationToken)
    {
        _submissions.Enqueue(submission);
        return Task.CompletedTask;
    }

    public Task<int> DeleteReceivedBeforeAsync(DateTimeOffset cutoff, CancellationToken cancellationToken)
    {
        var count = 0;
        // One pass over what is queued now: what stays goes back to the end.
        for (var left = _submissions.Count; left > 0 && _submissions.TryDequeue(out var submission); left--)
        {
            if (submission.ReceivedAt < cutoff)
            {
                count++;
            }
            else
            {
                _submissions.Enqueue(submission);
            }
        }

        return Task.FromResult(count);
    }

    public Task RecordRunAsync(RetentionRun run, CancellationToken cancellationToken)
    {
        LastRun = run;
        return Task.CompletedTask;
    }
}
