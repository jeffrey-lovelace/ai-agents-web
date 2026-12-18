using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Api.Contact;

/// <summary>Body of <c>POST /api/contact</c>.</summary>
public sealed record ContactRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(254)]
    public string Email { get; init; } = string.Empty;

    [StringLength(120)]
    public string? Company { get; init; }

    /// <summary>Nullable so that a request without a reason is rejected instead of getting the first one.</summary>
    [Required, EnumDataType(typeof(ContactReason))]
    public ContactReason? Reason { get; init; }

    [Required, StringLength(2000, MinimumLength = 10)]
    public string Message { get; init; } = string.Empty;

    /// <summary>
    /// Language of the page that sent the request, so the owner answers in it. Codes, not texts: see ADR 6.
    /// Optional for now, because pages left open from before it existed still post without it.
    /// </summary>
    [AllowedValues("es", "en", "pt", null, ErrorMessage = "Language must be es, en or pt.")]
    public string? Language { get; init; }

    /// <summary>Honeypot: hidden in the form, so only bots fill it in.</summary>
    public string? Website { get; init; }

    /// <summary>Milliseconds from when the visitor started, in the form or in the guide that fills it, to the submission.</summary>
    public long ElapsedMilliseconds { get; init; }
}
