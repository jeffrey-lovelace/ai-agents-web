using AiAgentsWeb.Api.Contact;

namespace AiAgentsWeb.Api.Tests.Contact;

internal static class ContactRequests
{
    public static ContactRequest Valid() => new()
    {
        Name = "Ana Rojas",
        Email = "ana@example.com",
        Company = "Example Ltd",
        Phone = "+591 700 00000",
        Message = "I would like to automate our appointments.",
        PreferredDate = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(3),
        PreferredTime = PreferredContactTime.Morning,
        ElapsedMilliseconds = 15_000,
    };
}
