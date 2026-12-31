namespace AiAgentsWeb.Agents.Chat;

/// <summary>A reply or a refusal, never both.</summary>
public sealed record ChatOutcome(ChatReply? Reply, ChatRefusal? Refusal);
