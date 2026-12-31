using AiAgentsWeb.AgentCore;
namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>
/// Development and tests: answers without a model, so the page and the limits can be tried for free.
/// It books a free slot when the visitor's last message names it, and otherwise offers the first ones.
/// </summary>
public sealed class ScriptedDemoChatClient : IDemoChatClient
{
    public static readonly TokenUsage UsagePerCall = new(InputTokens: 3_000, CachedInputTokens: 2_000, OutputTokens: 80);

    public Task<DemoCompletion> CompleteAsync(DemoPrompt prompt, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(prompt);
        cancellationToken.ThrowIfCancellationRequested();

        var chosen = prompt.FreeSlots.FirstOrDefault(slot =>
            prompt.LastVisitorText.Contains(slot, StringComparison.OrdinalIgnoreCase));
        var reply = chosen is null ? Offer(prompt) : Confirm(prompt.Language, chosen);

        return Task.FromResult(new DemoCompletion(reply, chosen, UsagePerCall));
    }

    private static string Offer(DemoPrompt prompt)
    {
        var slots = string.Join(", ", prompt.FreeSlots.Take(3));
        return prompt.Language switch
        {
            "en" => $"(Scripted agent) Free times: {slots}.",
            "pt" => $"(Agente roteirizado) Horários livres: {slots}.",
            _ => $"(Agente de prueba) Horarios libres: {slots}.",
        };
    }

    private static string Confirm(string language, string slot) => language switch
    {
        "en" => $"(Scripted agent) Booked {slot}. It is a demo.",
        "pt" => $"(Agente roteirizado) Marcado {slot}. É uma demonstração.",
        _ => $"(Agente de prueba) Reservado {slot}. Es una demo.",
    };
}
