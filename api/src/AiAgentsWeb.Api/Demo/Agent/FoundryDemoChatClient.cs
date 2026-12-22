using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text;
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

    // Statuses that refuse a request before the model runs, so nothing is billed.
    private static readonly HttpStatusCode[] RejectedUnprocessed =
    [
        HttpStatusCode.BadRequest,
        HttpStatusCode.Unauthorized,
        HttpStatusCode.Forbidden,
        HttpStatusCode.NotFound,
        HttpStatusCode.TooManyRequests,
    ];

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

        var body = Body(prompt, settings.Deployment);
        using var request = new HttpRequestMessage(HttpMethod.Post, new Uri(settings.Endpoint!, "openai/v1/chat/completions"))
        {
            Content = JsonContent.Create(body),
        };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token.Token);

        using var response = await SendAsync(request, cancellationToken);
        if (response.StatusCode == HttpStatusCode.BadRequest && await IsContentFilterAsync(response, cancellationToken))
        {
            return DemoCompletion.Filtered(prompt.Language, PromptUpperBound(body, settings.WorstCaseInputTokens));
        }

        if (!response.IsSuccessStatusCode)
        {
            // The body may quote the prompt, so only the status is kept.
            throw new DemoProviderException($"The provider answered {(int)response.StatusCode}.")
            {
                ModelMayHaveRun = !RejectedUnprocessed.Contains(response.StatusCode),
            };
        }

        try
        {
            using var document = await JsonDocument.ParseAsync(
                await response.Content.ReadAsStreamAsync(cancellationToken), cancellationToken: cancellationToken);
            return Read(document.RootElement, prompt.Language);
        }
        catch (JsonException exception)
        {
            throw new DemoProviderException("The answer was not JSON.", exception) { ModelMayHaveRun = true };
        }
    }

    private async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        try
        {
            return await httpClient.SendAsync(request, cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            // Only these happen before the request leaves. After that the provider may have run and billed it.
            throw new DemoProviderException($"The call failed: {exception.HttpRequestError}.", exception)
            {
                ModelMayHaveRun = exception.HttpRequestError is not (HttpRequestError.NameResolutionError
                    or HttpRequestError.ConnectionError or HttpRequestError.SecureConnectionError),
            };
        }
    }

    // A rejected prompt is billed but reports no tokens, and the model wrote nothing. A token is at least one byte,
    // so the bytes sent bound the input, and the cap keeps it within the reservation.
    private static DemoTokenUsage PromptUpperBound(JsonObject body, int maxInputTokens)
    {
        var bytes = body["messages"]!.AsArray().Sum(message => Encoding.UTF8.GetByteCount(message!["content"]!.GetValue<string>()));
        return new DemoTokenUsage(Math.Min(bytes, maxInputTokens), CachedInputTokens: 0, OutputTokens: 0);
    }

    // Only the error code is read: the rest of the body can quote the prompt.
    private static async Task<bool> IsContentFilterAsync(HttpResponseMessage response, CancellationToken cancellationToken)
    {
        try
        {
            using var document = await JsonDocument.ParseAsync(
                await response.Content.ReadAsStreamAsync(cancellationToken), cancellationToken: cancellationToken);
            return document.RootElement.ValueKind == JsonValueKind.Object
                && document.RootElement.TryGetProperty("error", out var error)
                && error.ValueKind == JsonValueKind.Object
                && error.TryGetProperty("code", out var code)
                && code.ValueKind == JsonValueKind.String
                && code.ValueEquals("content_filter");
        }
        catch (JsonException)
        {
            // Not the documented error shape, so it is reported as any other 400.
            return false;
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

    public static DemoCompletion Read(JsonElement root, string language)
    {
        // Read first: a call whose answer cannot be shown is billed all the same.
        var usage = Usage(root);
        try
        {
            var choice = root.GetProperty("choices")[0];
            var finishReason = choice.GetProperty("finish_reason").GetString();
            if (finishReason == "content_filter")
            {
                return DemoCompletion.Filtered(language, usage);
            }

            if (finishReason != "stop")
            {
                // "length": there is no complete answer to show.
                throw Unusable($"The answer ended with {finishReason}.", usage);
            }

            using var answer = JsonDocument.Parse(choice.GetProperty("message").GetProperty("content").GetString() ?? "");
            var reply = answer.RootElement.GetProperty("reply").GetString();
            if (string.IsNullOrWhiteSpace(reply))
            {
                throw Unusable("The answer had no reply.", usage);
            }

            var bookedSlot = answer.RootElement.GetProperty("bookedSlot");
            return new DemoCompletion(
                reply.Trim(),
                bookedSlot.ValueKind == JsonValueKind.String ? bookedSlot.GetString() : null,
                usage ?? throw Unusable("The answer had no usage.", usage));
        }
        catch (Exception exception) when (exception is JsonException or KeyNotFoundException or InvalidOperationException or IndexOutOfRangeException)
        {
            throw Unusable("The answer did not have the expected shape.", usage, exception);
        }
    }

    private static DemoProviderException Unusable(string message, DemoTokenUsage? usage, Exception? innerException = null) =>
        new(message, innerException) { ModelMayHaveRun = true, Usage = usage };

    private static DemoTokenUsage? Usage(JsonElement root)
    {
        try
        {
            var usage = root.GetProperty("usage");
            var cached = usage.TryGetProperty("prompt_tokens_details", out var details)
                && details.TryGetProperty("cached_tokens", out var cachedTokens)
                ? cachedTokens.GetInt32()
                : 0;
            return new DemoTokenUsage(usage.GetProperty("prompt_tokens").GetInt32(), cached, usage.GetProperty("completion_tokens").GetInt32());
        }
        catch (Exception exception) when (exception is KeyNotFoundException or InvalidOperationException or FormatException)
        {
            return null;
        }
    }

    private static JsonObject Message(string role, string content) => new() { ["role"] = role, ["content"] = content };
}
