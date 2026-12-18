namespace AiAgentsWeb.Api.Demo;

/// <summary>Response 200 of <c>POST /api/demo/messages</c>.</summary>
public sealed record DemoReply(string Reply, string? BookedSlot, int VisitorMessagesLeft);
