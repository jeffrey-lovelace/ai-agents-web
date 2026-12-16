using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Api.Contact;

public sealed class ContactRateLimitOptions
{
    public const string SectionName = "ContactRateLimit";

    [Range(1, 1000)]
    public int PermitLimit { get; init; } = 5;

    [Range(1, 1440)]
    public int WindowMinutes { get; init; } = 10;
}
