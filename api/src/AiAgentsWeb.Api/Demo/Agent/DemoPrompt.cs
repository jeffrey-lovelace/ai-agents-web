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

    public string LastVisitorText => Messages[^1].Text!;
}
