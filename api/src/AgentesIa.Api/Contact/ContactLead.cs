namespace AgentesIa.Api.Contact;

/// <summary>Contacto ya validado y listo para guardar.</summary>
public sealed record ContactLead(
    string Id,
    DateTimeOffset ReceivedAt,
    string Name,
    string Email,
    string? Company,
    string? Phone,
    string Message)
{
    public static ContactLead From(ContactRequest request, TimeProvider clock) => new(
        Guid.NewGuid().ToString("N"),
        clock.GetUtcNow(),
        request.Name.Trim(),
        request.Email.Trim(),
        string.IsNullOrWhiteSpace(request.Company) ? null : request.Company.Trim(),
        string.IsNullOrWhiteSpace(request.Phone) ? null : request.Phone.Trim(),
        request.Message.Trim());
}
