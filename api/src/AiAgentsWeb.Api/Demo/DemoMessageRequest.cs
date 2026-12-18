using System.ComponentModel.DataAnnotations;
using System.Text.RegularExpressions;

namespace AiAgentsWeb.Api.Demo;

/// <summary>
/// Body of <c>POST /api/demo/messages</c>. The browser keeps the conversation and sends it whole each turn (ADR 8).
/// Error messages never repeat what was sent: it may hold personal data.
/// </summary>
public sealed partial record DemoMessageRequest : IValidatableObject
{
    public const int MaxVisitorMessages = 12;
    public const int MaxVisitorTextLength = 500;
    public const int MaxAgentTextLength = 1500;
    public const int MaxFreeSlots = 20;

    [Required, AllowedValues("es", "en", "pt", ErrorMessage = "Language must be es, en or pt.")]
    public string? Language { get; init; }

    /// <summary>One visitor message more than the limit still passes, so the caller hears conversation_limit.</summary>
    [Required, Length(1, (MaxVisitorMessages * 2) + 1)]
    public IReadOnlyList<DemoChatMessage>? Messages { get; init; }

    [Required, Length(0, MaxFreeSlots)]
    public IReadOnlyList<string>? FreeSlots { get; init; }

    public int VisitorMessageCount => Messages?.Count(message => message?.IsFromVisitor == true) ?? 0;

    /// <summary>
    /// Counted from the history the browser sends, so a visitor can trim it to look like a new conversation and
    /// dodge the conversations-per-day limit. The messages-per-day limit of the same visitor is the one that binds
    /// (ADR 8): every call takes one message whatever the history says.
    /// </summary>
    public bool StartsConversation => VisitorMessageCount == 1;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        // A null element would fail every check below, so it is the only one reported.
        if (Messages?.Any(message => message is null) == true)
        {
            yield return new ValidationResult("Messages cannot be null.", [nameof(Messages)]);
            yield break;
        }

        if (Messages is { Count: > 0 } messages && !messages[^1].IsFromVisitor)
        {
            yield return new ValidationResult("The last message must be the visitor's.", [nameof(Messages)]);
        }

        if (Messages?.Any(message => message.IsFromVisitor && message.Text?.Length > MaxVisitorTextLength) == true)
        {
            yield return new ValidationResult(
                $"A visitor message has at most {MaxVisitorTextLength} characters.", [nameof(Messages)]);
        }

        if (FreeSlots is null)
        {
            yield break;
        }

        // A strict shape keeps the slots from carrying instructions to the model.
        if (FreeSlots.Any(slot => slot is null || !SlotPattern().IsMatch(slot)))
        {
            yield return new ValidationResult("Each free slot looks like tue-10:30.", [nameof(FreeSlots)]);
        }
        else if (FreeSlots.Distinct(StringComparer.Ordinal).Count() != FreeSlots.Count)
        {
            yield return new ValidationResult("Free slots are distinct.", [nameof(FreeSlots)]);
        }
    }

    [GeneratedRegex(@"^(mon|tue|wed|thu|fri|sat)-([01]\d|2[0-3]):[0-5]\d$", RegexOptions.CultureInvariant, 100)]
    private static partial Regex SlotPattern();
}

/// <summary>One turn of the conversation, as the browser shows it.</summary>
public sealed record DemoChatMessage
{
    public const string VisitorRole = "visitor";
    public const string AgentRole = "agent";

    [Required, AllowedValues(VisitorRole, AgentRole, ErrorMessage = "Role must be visitor or agent.")]
    public string? Role { get; init; }

    [Required, StringLength(DemoMessageRequest.MaxAgentTextLength, MinimumLength = 1)]
    public string? Text { get; init; }

    public bool IsFromVisitor => Role == VisitorRole;
}
