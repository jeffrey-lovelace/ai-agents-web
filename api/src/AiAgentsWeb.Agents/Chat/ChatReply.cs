namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// The agent's turn. When the content filter stopped it, <paramref name="Conversation"/> is null and the browser
/// leaves that exchange out of what it sends next.
/// </summary>
public sealed record ChatReply(string Reply, Conversation? Conversation, int VisitorMessagesLeft);
