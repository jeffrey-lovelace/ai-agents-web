using System.Text.Json.Nodes;

namespace AiAgentsWeb.AgentCore;

/// <summary>One call to a chat completions endpoint. A class, so that printing it never shows the token.</summary>
public sealed class ChatRequest(Uri endpoint, string bearerToken, JsonObject body, int inputTokenUpperBound)
{
    public Uri Endpoint { get; } = endpoint;

    public string BearerToken { get; } = bearerToken;

    public JsonObject Body { get; } = body;

    public int InputTokenUpperBound { get; } = inputTokenUpperBound;
}
