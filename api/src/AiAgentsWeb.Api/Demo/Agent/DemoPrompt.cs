using System.Text;

namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>What the model reads in one turn: the visitor's conversation, the free slots and the page language.</summary>
public sealed record DemoPrompt(
    string Language,
    IReadOnlyList<DemoChatMessage> Messages,
    IReadOnlyList<string> FreeSlots,
    int MaxOutputTokens)
{
    public static DemoPrompt From(DemoMessageRequest request, int maxOutputTokens)
    {
        ArgumentNullException.ThrowIfNull(request);
        return new DemoPrompt(request.Language!, request.Messages!, request.FreeSlots!, maxOutputTokens);
    }

    // What the provider adds around the texts: a few tokens per message, and the answer schema once.
    private const int TokensPerMessageFraming = 8;
    private const int AnswerFormatTokens = 400;

    /// <summary>
    /// The most input tokens this turn can be billed: a token is at least one byte of the instructions, the
    /// conversation and the context.
    /// </summary>
    public int InputTokenUpperBound => AnswerFormatTokens + Messages
        .Select(message => message.Text!)
        .Prepend(DemoClinicInstructions.Text)
        .Append(DemoClinicInstructions.Context(this))
        .Sum(text => Encoding.UTF8.GetByteCount(text) + TokensPerMessageFraming);

    public string LastVisitorText => Messages[^1].Text!;
}
