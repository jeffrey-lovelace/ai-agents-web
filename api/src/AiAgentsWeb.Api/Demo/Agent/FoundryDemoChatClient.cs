using System.Text.Json;
using System.Text.Json.Nodes;
using AiAgentsWeb.AgentCore;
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

    private readonly ChatCompletionsClient _completions = new(httpClient);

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

        var completion = await _completions.CompleteAsync(
            new ChatRequest(
                new Uri(settings.Endpoint!, "openai/v1/chat/completions"),
                token.Token,
                Body(prompt, settings.Deployment),
                prompt.InputTokenUpperBound),
            cancellationToken);
        return Answer(completion, prompt.Language);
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
            throw new ProviderException("The credential could not get a token.", exception);
        }
    }

    public static JsonObject Body(DemoPrompt prompt, string deployment)
    {
        ArgumentNullException.ThrowIfNull(prompt);
        var messages = new JsonArray { ChatCompletionsClient.Message("system", DemoClinicInstructions.Text) };
        foreach (var message in prompt.Messages)
        {
            messages.Add(ChatCompletionsClient.Message(message.IsFromVisitor ? "user" : "assistant", message.Text!));
        }

        // After the history, so the instructions and earlier turns stay a cacheable prefix.
        messages.Add(ChatCompletionsClient.Message("system", DemoClinicInstructions.Context(prompt)));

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

    public static DemoCompletion Read(JsonElement root, string language) => Answer(ChatCompletionsClient.Read(root), language);

    private static DemoCompletion Answer(ChatCompletion completion, string language)
    {
        if (completion.IsFiltered)
        {
            return DemoCompletion.Filtered(language, completion.Usage);
        }

        try
        {
            using var answer = JsonDocument.Parse(completion.Content);
            var reply = answer.RootElement.GetProperty("reply").GetString();
            if (string.IsNullOrWhiteSpace(reply))
            {
                throw ChatCompletionsClient.Unusable("The answer had no reply.", completion.Usage);
            }

            var bookedSlot = answer.RootElement.GetProperty("bookedSlot");
            return new DemoCompletion(
                reply.Trim(),
                bookedSlot.ValueKind == JsonValueKind.String ? bookedSlot.GetString() : null,
                completion.Usage);
        }
        catch (Exception exception) when (exception is JsonException or KeyNotFoundException or InvalidOperationException)
        {
            throw ChatCompletionsClient.Unusable("The answer did not have the expected shape.", completion.Usage, exception);
        }
    }
}
