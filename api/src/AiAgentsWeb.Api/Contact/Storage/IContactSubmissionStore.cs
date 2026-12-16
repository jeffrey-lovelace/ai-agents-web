namespace AiAgentsWeb.Api.Contact.Storage;

public interface IContactSubmissionStore
{
    Task SaveAsync(ContactSubmission submission, CancellationToken cancellationToken);
}
