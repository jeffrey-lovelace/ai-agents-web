using System.Text.Json.Nodes;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Chat;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Models;

/// <summary>
/// Calls the OpenAI API, documented at
/// https://developers.openai.com/api/reference/resources/chat/subresources/completions/methods/create/.
/// </summary>
public sealed class OpenAiModel(HttpClient httpClient, IOptions<OpenAiOptions> options) : IAgentModel
{
    public static readonly Uri Endpoint = new("https://api.openai.com/v1/chat/completions");

    private readonly ChatCompletionsClient _completions = new(httpClient);

    public async Task<ModelAnswer> CompleteAsync(AgentPrompt prompt, string providerKey, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(prompt);
        var completion = await _completions.CompleteAsync(
            new ChatRequest(Endpoint, providerKey, Body(prompt, options.Value.Model), prompt.InputTokenUpperBound), cancellationToken);

        var text = completion.Content.Trim();
        if (!completion.IsFiltered && text.Length is 0 or > ChatMessage.MaxAgentTextLength)
        {
            // A longer one could not be sent back within the size the reservation counts on.
            throw ChatCompletionsClient.Unusable($"The answer had {text.Length} characters.", completion.Usage);
        }

        return new ModelAnswer(text, completion.Usage, completion.IsFiltered);
    }

    private static JsonObject Body(AgentPrompt prompt, string model)
    {
        var messages = new JsonArray { ChatCompletionsClient.Message("developer", prompt.Instructions) };
        foreach (var message in prompt.Messages)
        {
            messages.Add(ChatCompletionsClient.Message(message.IsFromVisitor ? "user" : "assistant", message.Text!));
        }

        messages.Add(ChatCompletionsClient.Message("developer", prompt.Context));

        return new JsonObject
        {
            ["model"] = model,
            ["messages"] = messages,
            ["max_completion_tokens"] = prompt.MaxOutputTokens,
            ["reasoning_effort"] = "none",
            ["store"] = false,
            // Keeps the provider's cache of each agent apart while they share our account.
            ["prompt_cache_key"] = prompt.Agent.Id.ToString(),
        };
    }
}
