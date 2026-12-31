using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>What makes one agent, as its <c>agent.json</c> says. The messages name the field, never its value.</summary>
public sealed record AgentConfiguration : IValidatableObject
{
    public const int MaxNeverPromise = 20;
    public const int MaxNeverPromiseLength = 200;

    [Required]
    public string? Id { get; init; }

    [Required, StringLength(100)]
    public string? BusinessName { get; init; }

    [Required, StringLength(100)]
    public string? AgentName { get; init; }

    [Required, AllowedValues("es", "en", "pt", ErrorMessage = "Language must be es, en or pt.")]
    public string? Language { get; init; }

    [Required, Length(1, MaxNeverPromise)]
    public IReadOnlyList<string>? NeverPromise { get; init; }

    [Required, StringLength(100)]
    public string? HandoffName { get; init; }

    [Required, StringLength(200)]
    public string? HandoffContact { get; init; }

    /// <summary>Days and hours when that person answers, as visitors read them.</summary>
    [Required, StringLength(200)]
    public string? HandoffHours { get; init; }

    [Required, StringLength(500)]
    public string? OutOfHoursMessage { get; init; }

    /// <summary>IANA name, such as America/La_Paz: without it the model cannot tell whether it is out of hours.</summary>
    [Required]
    public string? TimeZone { get; init; }

    [Required]
    public string? TestPasswordHash { get; init; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (NeverPromise!.Any(item => string.IsNullOrWhiteSpace(item) || item.Length > MaxNeverPromiseLength))
        {
            yield return new ValidationResult($"Each NeverPromise item has 1 to {MaxNeverPromiseLength} characters.");
        }

        if (!TimeZoneInfo.TryFindSystemTimeZoneById(TimeZone!, out _))
        {
            yield return new ValidationResult("TimeZone must be an IANA name, such as America/La_Paz.");
        }

        if (!TestPage.TestPassword.IsHash(TestPasswordHash))
        {
            yield return new ValidationResult("TestPasswordHash must be the hash that new-agent wrote.");
        }
    }
}
