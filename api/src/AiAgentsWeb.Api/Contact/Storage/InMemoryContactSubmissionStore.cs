using System.Collections.Concurrent;

namespace AiAgentsWeb.Api.Contact.Storage;

/// <summary>Local development and tests only: everything is lost on restart.</summary>
public sealed class InMemoryContactSubmissionStore : IContactSubmissionStore
{
    private readonly ConcurrentQueue<ContactSubmission> _submissions = new();

    public IReadOnlyCollection<ContactSubmission> Submissions => _submissions;

    public Task SaveAsync(ContactSubmission submission, CancellationToken cancellationToken)
    {
        _submissions.Enqueue(submission);
        return Task.CompletedTask;
    }
}
