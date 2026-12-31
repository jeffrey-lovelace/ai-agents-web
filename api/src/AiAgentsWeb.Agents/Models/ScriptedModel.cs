using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Texts;

namespace AiAgentsWeb.Agents.Models;

/// <summary>
/// Answers without a provider or a key, to try the page and the limits for free. It quotes the line of the
/// information that shares most words with the question, or says that it does not know. It does not follow the
/// instructions: only a real model shows how an agent behaves.
/// </summary>
public sealed class ScriptedModel : IAgentModel
{
    private const int ShortestWord = 4;
    private const int LongestQuote = 400;

    private static readonly TokenUsage UsagePerCall = new(InputTokens: 3_000, CachedInputTokens: 2_000, OutputTokens: 80);

    public Task<ModelAnswer> CompleteAsync(AgentPrompt prompt, string providerKey, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(prompt);
        cancellationToken.ThrowIfCancellationRequested();

        var texts = AgentTexts.For(prompt.Agent.Configuration);
        var question = Words(prompt.Messages[^1].Text!);
        var line = prompt.Agent.Information.Split('\n').MaxBy(text => Words(text).Intersect(question).Count())!;
        var answer = Words(line).Overlaps(question) ? line[..Math.Min(line.Length, LongestQuote)] : texts.DoesNotKnow;
        return Task.FromResult(new ModelAnswer($"{texts.ScriptedLabel} {answer}", UsagePerCall));
    }

    private static HashSet<string> Words(string text) => text
        .Split([' ', ',', '.', ':', ';', '?', '¿', '!', '¡'], StringSplitOptions.RemoveEmptyEntries)
        .Where(word => word.Length >= ShortestWord)
        .ToHashSet(StringComparer.OrdinalIgnoreCase);
}
