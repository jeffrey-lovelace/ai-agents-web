namespace AiAgentsWeb.Api.Contact.Spam;

/// <summary>One independent spam check. Add a new rule by registering another implementation.</summary>
public interface ISpamRule
{
    bool IsSpam(ContactRequest request);
}
