using AiAgentsWeb.Api.Demo;

namespace AiAgentsWeb.Api.Tests.Demo;

internal static class DemoRequests
{
    public static readonly string[] FreeSlots = ["tue-10:30", "tue-16:00", "wed-09:00"];

    public static DemoChatMessage Visitor(string text) => new() { Role = DemoChatMessage.VisitorRole, Text = text };

    public static DemoChatMessage Agent(string text) => new() { Role = DemoChatMessage.AgentRole, Text = text };

    public static DemoMessageRequest First(string text = "¿Cuánto cuesta una limpieza?") => new()
    {
        Language = "es",
        Messages = [Visitor(text)],
        FreeSlots = FreeSlots,
    };

    /// <summary>A conversation whose last message is the visitor's message number <paramref name="visitorMessages"/>.</summary>
    public static DemoMessageRequest WithVisitorMessages(int visitorMessages)
    {
        var messages = new List<DemoChatMessage>();
        for (var turn = 1; turn <= visitorMessages; turn++)
        {
            if (turn > 1)
            {
                messages.Add(Agent($"Respuesta {turn - 1}"));
            }

            messages.Add(Visitor($"Pregunta {turn}"));
        }

        return First() with { Messages = messages };
    }
}
