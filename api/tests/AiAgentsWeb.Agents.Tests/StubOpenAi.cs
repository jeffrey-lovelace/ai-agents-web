using System.Collections.Concurrent;
using System.Net;
using System.Text;
using System.Text.Json.Nodes;

namespace AiAgentsWeb.Agents.Tests;

/// <summary>Stands in for the network, so the real client runs and nothing reaches a provider.</summary>
internal sealed class StubOpenAi : HttpMessageHandler
{
    private readonly ConcurrentQueue<StubCall> _calls = new();

    public IReadOnlyList<StubCall> Calls => [.. _calls];

    public Func<CancellationToken, Task<HttpResponseMessage>> Respond { get; set; } = _ => Task.FromResult(Answer("La revisión cuesta 15 USD."));

    public static HttpResponseMessage Answer(string text, string finishReason = "stop") => Json(HttpStatusCode.OK, new JsonObject
    {
        ["choices"] = new JsonArray(new JsonObject
        {
            ["finish_reason"] = finishReason,
            ["message"] = new JsonObject { ["role"] = "assistant", ["content"] = text },
        }),
        ["usage"] = new JsonObject
        {
            ["prompt_tokens"] = 3_000,
            ["completion_tokens"] = 60,
            ["prompt_tokens_details"] = new JsonObject { ["cached_tokens"] = 1_000, ["cache_write_tokens"] = 2_000 },
        },
    }.ToJsonString());

    public static HttpResponseMessage Json(HttpStatusCode status, string body) =>
        new(status) { Content = new StringContent(body, Encoding.UTF8, "application/json") };

    protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        var body = JsonNode.Parse(await request.Content!.ReadAsStringAsync(cancellationToken))!;
        _calls.Enqueue(new StubCall(request.RequestUri!, request.Headers.Authorization!.ToString(), body));
        return await Respond(cancellationToken);
    }
}

internal sealed record StubCall(Uri Uri, string Authorization, JsonNode Body)
{
    public IReadOnlyList<(string Role, string Text)> Messages =>
        [.. Body["messages"]!.AsArray().Select(message => ((string)message!["role"]!, (string)message["content"]!))];
}
