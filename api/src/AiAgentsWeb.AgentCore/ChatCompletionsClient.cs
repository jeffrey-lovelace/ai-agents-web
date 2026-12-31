using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace AiAgentsWeb.AgentCore;

/// <summary>
/// Speaks the OpenAI chat completions format, which Microsoft Foundry shares. Failures are
/// <see cref="ProviderException"/> and say whether the call may be billed; they never quote the prompt or the token.
/// </summary>
public sealed class ChatCompletionsClient(HttpClient httpClient)
{
    // Statuses that refuse a request before the model runs, so nothing is billed.
    private static readonly HttpStatusCode[] RejectedUnprocessed =
    [
        HttpStatusCode.BadRequest,
        HttpStatusCode.Unauthorized,
        HttpStatusCode.Forbidden,
        HttpStatusCode.NotFound,
        HttpStatusCode.TooManyRequests,
    ];

    public async Task<ChatCompletion> CompleteAsync(ChatRequest chat, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(chat);
        using var request = new HttpRequestMessage(HttpMethod.Post, chat.Endpoint) { Content = JsonContent.Create(chat.Body) };
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", chat.BearerToken);

        using var response = await SendAsync(request, cancellationToken);
        if (response.StatusCode == HttpStatusCode.BadRequest && await IsContentFilterAsync(response, cancellationToken))
        {
            // Billed, but no tokens are reported and the model wrote nothing: the input is counted at its bound.
            return new ChatCompletion("", new TokenUsage(chat.InputTokenUpperBound, 0, 0), IsFiltered: true);
        }

        if (!response.IsSuccessStatusCode)
        {
            // The body may quote the prompt, so only the status is kept.
            throw new ProviderException($"The provider answered {(int)response.StatusCode}.")
            {
                ModelMayHaveRun = !RejectedUnprocessed.Contains(response.StatusCode),
            };
        }

        try
        {
            using var document = await JsonDocument.ParseAsync(
                await response.Content.ReadAsStreamAsync(cancellationToken), cancellationToken: cancellationToken);
            return Read(document.RootElement);
        }
        catch (JsonException exception)
        {
            throw new ProviderException("The answer was not JSON.", exception) { ModelMayHaveRun = true };
        }
    }

    public static ChatCompletion Read(JsonElement root)
    {
        // Read first: a call whose answer cannot be shown is billed all the same.
        var usage = Usage(root);
        try
        {
            var choice = root.GetProperty("choices")[0];
            var finishReason = choice.GetProperty("finish_reason").GetString();
            if (finishReason == "content_filter")
            {
                return new ChatCompletion("", usage, IsFiltered: true);
            }

            if (finishReason != "stop")
            {
                // "length": there is no complete answer to show.
                throw Unusable($"The answer ended with {finishReason}.", usage);
            }

            return new ChatCompletion(
                choice.GetProperty("message").GetProperty("content").GetString() ?? "",
                usage ?? throw Unusable("The answer had no usage.", usage));
        }
        catch (Exception exception) when (exception is KeyNotFoundException or InvalidOperationException or IndexOutOfRangeException)
        {
            throw Unusable("The answer did not have the expected shape.", usage, exception);
        }
    }

    /// <summary>The model ran and was billed, but its answer cannot be shown.</summary>
    public static ProviderException Unusable(string message, TokenUsage? usage, Exception? innerException = null) =>
        new(message, innerException) { ModelMayHaveRun = true, Usage = usage };

    public static JsonObject Message(string role, string content) => new() { ["role"] = role, ["content"] = content };

    private async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
    {
        try
        {
            return await httpClient.SendAsync(request, cancellationToken);
        }
        catch (HttpRequestException exception)
        {
            // Only these happen before the request leaves. After that the provider may have run and billed it.
            throw new ProviderException($"The call failed: {exception.HttpRequestError}.", exception)
            {
                ModelMayHaveRun = exception.HttpRequestError is not (HttpRequestError.NameResolutionError
                    or HttpRequestError.ConnectionError or HttpRequestError.SecureConnectionError),
            };
        }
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

    private static TokenUsage? Usage(JsonElement root)
    {
        try
        {
            var usage = root.GetProperty("usage");
            var hasDetails = usage.TryGetProperty("prompt_tokens_details", out var details);
            return new TokenUsage(
                usage.GetProperty("prompt_tokens").GetInt32(),
                hasDetails ? Detail(details, "cached_tokens") : 0,
                usage.GetProperty("completion_tokens").GetInt32(),
                hasDetails ? Detail(details, "cache_write_tokens") : 0);
        }
        catch (Exception exception) when (exception is KeyNotFoundException or InvalidOperationException or FormatException)
        {
            return null;
        }
    }

    private static int Detail(JsonElement details, string name) =>
        details.TryGetProperty(name, out var tokens) ? tokens.GetInt32() : 0;
}
