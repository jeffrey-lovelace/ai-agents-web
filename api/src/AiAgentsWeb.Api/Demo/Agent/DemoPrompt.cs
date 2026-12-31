using AiAgentsWeb.AgentCore;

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

    // The answer schema, which the provider adds once.
    private const int AnswerFormatTokens = 400;

    /// <summary>
    /// The most input tokens this turn can be billed: a token is at least one byte of the instructions, the
    /// conversation and the context.
    /// </summary>
    public int InputTokenUpperBound => AnswerFormatTokens + TokenBound.Of(Messages
        .Select(message => message.Text!)
        .Prepend(DemoClinicInstructions.Text)
        .Append(DemoClinicInstructions.Context(this)));

    public string LastVisitorText => Messages[^1].Text!;
}
