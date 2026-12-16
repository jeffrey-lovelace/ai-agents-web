using AiAgentsWeb.Api.Contact.Spam;
using AiAgentsWeb.Api.Contact.Storage;

namespace AiAgentsWeb.Api.Contact;

public sealed partial class ContactService(
    IEnumerable<ISpamRule> spamRules,
    IContactSubmissionStore store,
    TimeProvider timeProvider,
    ILogger<ContactService> logger) : IContactService
{
    public async Task SubmitAsync(ContactRequest request, CancellationToken cancellationToken)
    {
        var matchedRule = spamRules.FirstOrDefault(rule => rule.IsSpam(request));
        if (matchedRule is not null)
        {
            // The caller gets the same response as a real visitor, so bots learn nothing.
            LogSpamDiscarded(matchedRule.GetType().Name);
            return;
        }

        var submission = ContactSubmission.Create(request, timeProvider.GetUtcNow());
        await store.SaveAsync(submission, cancellationToken);
        LogSubmissionSaved(submission.Id);
    }

    // Log identifiers only: names, emails and messages are personal data.
    [LoggerMessage(LogLevel.Information, "Contact submission {SubmissionId} saved.")]
    private partial void LogSubmissionSaved(Guid submissionId);

    [LoggerMessage(LogLevel.Warning, "Contact request discarded by {SpamRule}.")]
    private partial void LogSpamDiscarded(string spamRule);
}
