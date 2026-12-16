using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Api.Contact;

/// <summary>Body of <c>POST /api/contact</c>.</summary>
public sealed record ContactRequest : IValidatableObject
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(254)]
    public string Email { get; init; } = string.Empty;

    [StringLength(120)]
    public string? Company { get; init; }

    [StringLength(30), RegularExpression(@"^[0-9+()\s.-]{6,30}$")]
    public string? Phone { get; init; }

    [Required, StringLength(2000, MinimumLength = 10)]
    public string Message { get; init; } = string.Empty;

    public DateOnly? PreferredDate { get; init; }

    [EnumDataType(typeof(PreferredContactTime))]
    public PreferredContactTime PreferredTime { get; init; }

    /// <summary>Honeypot: hidden in the form, so only bots fill it in.</summary>
    public string? Website { get; init; }

    /// <summary>Milliseconds from when the visitor started, in the form or in the guide that fills it, to the submission.</summary>
    public long ElapsedMilliseconds { get; init; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        var timeProvider = validationContext.GetService(typeof(TimeProvider)) as TimeProvider ?? TimeProvider.System;

        // One day of tolerance: "today" for the visitor can still be yesterday in UTC.
        var earliestDate = DateOnly.FromDateTime(timeProvider.GetUtcNow().UtcDateTime).AddDays(-1);

        if (PreferredDate < earliestDate)
        {
            yield return new ValidationResult("The preferred date cannot be in the past.", [nameof(PreferredDate)]);
        }
    }
}
