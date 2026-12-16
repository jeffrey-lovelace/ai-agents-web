namespace AiAgentsWeb.Api.Contact.Spam;

/// <summary>Visitors cannot see the honeypot field, so any value comes from a bot.</summary>
public sealed class HoneypotRule : ISpamRule
{
    public bool IsSpam(ContactRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        return !string.IsNullOrEmpty(request.Website);
    }
}
