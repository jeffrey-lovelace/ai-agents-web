using AiAgentsWeb.Api.Contact;

namespace AiAgentsWeb.Api.Tests.Contact;

internal static class ContactRequests
{
    public static ContactRequest Valid() => new()
    {
        Name = "Ana Rojas",
        Email = "ana@example.com",
        Company = "Example Ltd",
        Reason = ContactReason.BeforeBuying,
        Message = "I would like to automate our appointments.",
        Language = "es",
        ElapsedMilliseconds = 15_000,
    };
}
