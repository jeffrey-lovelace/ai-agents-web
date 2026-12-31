using System.Globalization;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;

namespace AiAgentsWeb.Agents.Models;

/// <summary>What the model reads in one turn: one agent's instructions, the conversation and the time there.</summary>
public sealed record AgentPrompt(
    AgentDefinition Agent, IReadOnlyList<ChatMessage> Messages, DateTimeOffset Now, int MaxOutputTokens)
{
    public string Instructions { get; } = AgentInstructions.For(Agent);

    /// <summary>Apart from the instructions, which stay the same between turns so the provider can cache them.</summary>
    public string Context => string.Create(
        CultureInfo.InvariantCulture,
        $"It is now {TimeZoneInfo.ConvertTimeBySystemTimeZoneId(Now, Agent.Configuration.TimeZone!):dddd yyyy-MM-dd HH:mm} at the business.");

    public int InputTokenUpperBound =>
        TokenBound.Of(Messages.Select(message => message.Text!).Prepend(Instructions).Append(Context));
}
