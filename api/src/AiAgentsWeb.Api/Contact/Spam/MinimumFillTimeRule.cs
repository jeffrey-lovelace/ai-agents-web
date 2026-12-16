namespace AiAgentsWeb.Api.Contact.Spam;

/// <summary>Nobody reads the form and writes a message in under two seconds.</summary>
public sealed class MinimumFillTimeRule : ISpamRule
{
    private static readonly TimeSpan MinimumFillTime = TimeSpan.FromSeconds(2);

    public bool IsSpam(ContactRequest request)
    {
        ArgumentNullException.ThrowIfNull(request);
        return request.ElapsedMilliseconds < MinimumFillTime.TotalMilliseconds;
    }
}
