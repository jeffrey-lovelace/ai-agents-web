namespace AiAgentsWeb.Api.Contact;

/// <summary>A contact request that passed validation and the spam rules.</summary>
public sealed record ContactSubmission(
    Guid Id,
    DateTimeOffset ReceivedAt,
    string Name,
    string Email,
    string? Company,
    ContactReason Reason,
    string Message,
    string Language)
{
    public static ContactSubmission Create(ContactRequest request, DateTimeOffset receivedAt)
    {
        ArgumentNullException.ThrowIfNull(request);
        var reason = request.Reason ?? throw new ArgumentException("The request has no reason.", nameof(request));
        var language = request.Language ?? throw new ArgumentException("The request has no language.", nameof(request));

        return new ContactSubmission(
            Guid.NewGuid(),
            receivedAt,
            request.Name.Trim(),
            request.Email.Trim(),
            NormalizeOptional(request.Company),
            reason,
            request.Message.Trim(),
            language);
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
