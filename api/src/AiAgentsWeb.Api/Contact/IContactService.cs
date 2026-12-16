namespace AiAgentsWeb.Api.Contact;

public interface IContactService
{
    Task SubmitAsync(ContactRequest request, CancellationToken cancellationToken);
}
