using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Azure;
using Azure.Core;
using Azure.Identity;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>
/// Calls the model deployed in Microsoft Foundry through its OpenAI v1 chat completions API, with the API's
/// managed identity. The answer follows a JSON schema, so the reply and the booked slot come apart.
/// </summary>
public sealed class FoundryDemoChatClient(
    HttpClient httpClient,
    TokenCredential credential,
    IOptions<DemoOptions> options) : IDemoChatClient
{
    private static readonly string[] Scopes = ["https://cognitiveservices.azure.com/.default"];

    private static readonly JsonObject AnswerSchema = new()
    {
        ["type"] = "object",
        ["additionalProperties"] = false,
        ["required"] = new JsonArray("reply", "bookedSlot"),
        ["properties"] = new JsonObject
        {
            ["reply"] = new JsonObject { ["type"] = "string" },
            ["bookedSlot"] = new JsonObject { ["type"] = new JsonArray("string", "null") },
        },
    };

    public async Task<DemoCompletion> CompleteAsync(DemoPrompt prompt, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(prompt);
        var settings = options.Value;
        var token = await TokenAsync(cancellationToken);

        using var request = new HttpRequestMessage(HttpMethod.Post, new Uri(settings.Endpoint!, "openai/v1/chat/completions"))
        {
            Content = JsonContent.Create(Body(prompt, settings.Deployment)),
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Token);

        using var response = await httpClient.SendAsync(request, cancellationToken);
        if (!response.IsSuccessStatusCode)
        {
            // The body may quote the prompt, so only the status is kept.
            throw new DemoProviderException($"The provider answered {(int)response.StatusCode}.");
        }

        try
        {
            using var document = await JsonDocument.ParseAsync(
                await response.Content.ReadAsStreamAsync(cancellationToken), cancellationToken: cancellationToken);
            return Read(document.RootElement);
        }
        catch (JsonException exception)
        {
            throw new DemoProviderException("The answer was not JSON.", exception);
        }
    }

    // The messages of these exceptions can quote the token request, so they stay in the inner exception.
    private async Task<AccessToken> TokenAsync(CancellationToken cancellationToken)
    {
        try
        {
            return await credential.GetTokenAsync(new TokenRequestContext(Scopes), cancellationToken);
        }
        catch (Exception exception) when (exception is AuthenticationFailedException or RequestFailedException)
        {
            throw new DemoProviderException("The credential could not get a token.", exception);
        }
    }

    public static JsonObject Body(DemoPrompt prompt, string deployment)
    {
        ArgumentNullException.ThrowIfNull(prompt);
        var messages = new JsonArray { Message("system", DemoClinicInstructions.Text) };
        foreach (var message in prompt.Messages)
        {
            messages.Add(Message(message.IsFromVisitor ? "user" : "assistant", message.Text!));
        }

        // After the history, so the instructions and earlier turns stay a cacheable prefix.
        messages.Add(Message("system", DemoClinicInstructions.Context(prompt)));

        return new JsonObject
        {
            ["model"] = deployment,
            ["messages"] = messages,
            ["max_completion_tokens"] = prompt.MaxOutputTokens,
            ["reasoning_effort"] = "none",
            ["response_format"] = new JsonObject
            {
                ["type"] = "json_schema",
                ["json_schema"] = new JsonObject
                {
                    ["name"] = "demo_answer",
                    ["strict"] = true,
                    ["schema"] = AnswerSchema.DeepClone(),
                },
            },
        };
    }

    public static DemoCompletion Read(JsonElement root)
    {
        try
        {
            var choice = root.GetProperty("choices")[0];
            var finishReason = choice.GetProperty("finish_reason").GetString();
            if (finishReason != "stop")
            {
                // "content_filter" or "length": there is no complete answer to show.
                throw new DemoProviderException($"The answer ended with {finishReason}.");
            }

            using var answer = JsonDocument.Parse(choice.GetProperty("message").GetProperty("content").GetString() ?? "");
            var reply = answer.RootElement.GetProperty("reply").GetString();
            if (string.IsNullOrWhiteSpace(reply))
            {
                throw new DemoProviderException("The answer had no reply.");
            }

            var bookedSlot = answer.RootElement.GetProperty("bookedSlot");
            return new DemoCompletion(
                reply.Trim(),
                bookedSlot.ValueKind == JsonValueKind.String ? bookedSlot.GetString() : null,
                Usage(root.GetProperty("usage")));
        }
        catch (Exception exception) when (exception is JsonException or KeyNotFoundException or InvalidOperationException or IndexOutOfRangeException)
        {
            throw new DemoProviderException("The answer did not have the expected shape.", exception);
        }
    }

    private static DemoTokenUsage Usage(JsonElement usage)
    {
        var cached = usage.TryGetProperty("prompt_tokens_details", out var details)
            && details.TryGetProperty("cached_tokens", out var cachedTokens)
            ? cachedTokens.GetInt32()
            : 0;
        return new DemoTokenUsage(usage.GetProperty("prompt_tokens").GetInt32(), cached, usage.GetProperty("completion_tokens").GetInt32());
    }

    private static JsonObject Message(string role, string content) => new() { ["role"] = role, ["content"] = content };
}
