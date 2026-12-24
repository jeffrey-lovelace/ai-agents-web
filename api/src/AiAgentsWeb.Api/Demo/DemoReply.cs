namespace AiAgentsWeb.Api.Demo;

/// <summary>
/// Response 200 of <c>POST /api/demo/messages</c>. When <paramref name="Filtered"/>, the reply is the fixed one and
/// the browser leaves that exchange out of what it sends next (ADR 8).
/// </summary>
public sealed record DemoReply(string Reply, string? BookedSlot, int VisitorMessagesLeft, bool Filtered);
