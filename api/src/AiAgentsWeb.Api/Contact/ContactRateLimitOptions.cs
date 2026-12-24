using AiAgentsWeb.Api.Configuration;

namespace AiAgentsWeb.Api.Contact;

public sealed class ContactRateLimitOptions : FixedWindowRateLimitOptions
{
    public const string SectionName = "ContactRateLimit";

    public ContactRateLimitOptions() => PermitLimit = 5;
}
