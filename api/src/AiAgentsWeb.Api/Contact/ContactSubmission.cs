namespace AiAgentsWeb.Api.Contact;

/// <summary>A contact request that passed validation and the spam rules.</summary>
public sealed record ContactSubmission(
    Guid Id,
    DateTimeOffset ReceivedAt,
    string Name,
    string Email,
    string? Company,
    string? Phone,
    string Message,
    DateOnly? PreferredDate,
    PreferredContactTime PreferredTime)
{
    public static ContactSubmission Create(ContactRequest request, DateTimeOffset receivedAt)
    {
        ArgumentNullException.ThrowIfNull(request);

        return new ContactSubmission(
            Guid.NewGuid(),
            receivedAt,
            request.Name.Trim(),
            request.Email.Trim(),
            NormalizeOptional(request.Company),
            NormalizeOptional(request.Phone),
            request.Message.Trim(),
            request.PreferredDate,
            request.PreferredTime);
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
