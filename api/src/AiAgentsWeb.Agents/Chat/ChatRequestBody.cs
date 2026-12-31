using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// One message of a visitor with everything said before it. The browser keeps the conversation (ADR 13). Error
/// messages never repeat what was sent: it may hold personal data.
/// </summary>
public sealed record ChatRequestBody : IValidatableObject
{
    public const int MaxVisitorMessages = 12;

    /// <summary>Null with the first message, before the server has issued one.</summary>
    public Conversation? Conversation { get; init; }

    /// <summary>One visitor message more than the limit still passes, so the caller hears conversation_limit.</summary>
    [Required, Length(1, (MaxVisitorMessages * 2) + 1)]
    public IReadOnlyList<ChatMessage>? Messages { get; init; }

    public int VisitorMessageCount => (Messages!.Count + 1) / 2;

    public bool StartsConversation => Messages!.Count == 1;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (Messages is null)
        {
            yield break;
        }

        // A null element or a missing turn would fail every check below, so it is the only one reported.
        if (Messages.Count % 2 == 0 || Messages.Where((message, index) => message?.IsFromVisitor != (index % 2 == 0)).Any())
        {
            yield return new ValidationResult(
                "Messages take turns, and the first and the last are the visitor's.", [nameof(Messages)]);
            yield break;
        }

        if (Messages.Any(message => message.IsFromVisitor && message.Text?.Length > ChatMessage.MaxVisitorTextLength))
        {
            yield return new ValidationResult(
                $"A visitor message has at most {ChatMessage.MaxVisitorTextLength} characters.", [nameof(Messages)]);
        }

        if (StartsConversation != Conversation is null)
        {
            yield return new ValidationResult(
                "Every message after the first needs its conversation.", [nameof(Conversation)]);
        }
    }
}
