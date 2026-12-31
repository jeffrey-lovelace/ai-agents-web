using System.Diagnostics;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Configuration;
using AiAgentsWeb.Agents.Models;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// One turn of one agent. The history is checked first, then the limits: conversation, visitor, day. The request has
/// a valid shape.
/// </summary>
public sealed partial class AgentService(
    IAgentModel model,
    ConversationSigner signer,
    TimeProvider timeProvider,
    IOptions<AgentsOptions> options,
    IOptions<OpenAiOptions> openAi,
    ILogger<AgentService> logger)
{
    private const decimal MicroUsdPerUsd = 1_000_000m;

    public async Task<ChatOutcome> ReplyAsync(
        AgentContext agent, ChatRequestBody request, string visitor, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(agent);
        ArgumentNullException.ThrowIfNull(request);
        if (signer.Check(agent.Id, request) is { } untrusted)
        {
            return Refuse(agent, untrusted);
        }

        if (request.VisitorMessageCount > ChatRequestBody.MaxVisitorMessages)
        {
            return Refuse(agent, ChatRefusal.ConversationLimit);
        }

        if (!agent.Allowance.TryTake(visitor, request.StartsConversation))
        {
            return Refuse(agent, ChatRefusal.VisitorLimit);
        }

        var now = timeProvider.GetUtcNow();
        var prompt = new AgentPrompt(agent.Definition, request.Messages!, now, options.Value.MaxOutputTokens);
        var result = await new SpendGuard(agent.Ledger, logger).RunAsync(
            BudgetOf(prompt), token => CompleteAsync(agent, prompt, token), cancellationToken);
        if (result.Failure is { } failure)
        {
            return Refuse(agent, ChatRefusal.From(failure));
        }

        var answer = result.Answer!;
        var messagesLeft = ChatRequestBody.MaxVisitorMessages - request.VisitorMessageCount;
        return new ChatOutcome(
            answer.IsFiltered
                ? new ChatReply(agent.Texts.Filtered, Conversation: null, messagesLeft)
                : new ChatReply(answer.Text, signer.Sign(agent.Id, request, answer.Text), messagesLeft),
            Refusal: null);
    }

    private CallBudget BudgetOf(AgentPrompt prompt)
    {
        var prices = openAi.Value.Prices;

        // The dearest way to bill the input: all of it written to the provider's cache.
        var input = prompt.InputTokenUpperBound;
        var worst = new TokenUsage(input, CachedInputTokens: 0, prompt.MaxOutputTokens, CacheWriteTokens: input);
        return new CallBudget(
            DateOnly.FromDateTime(prompt.Now.UtcDateTime),
            prices.CostMicroUsd(worst),
            (long)(options.Value.DailyLimitUsd * MicroUsdPerUsd),
            TimeSpan.FromSeconds(options.Value.TimeoutSeconds),
            prices.CostMicroUsd);
    }

    private async Task<ModelAnswer> CompleteAsync(AgentContext agent, AgentPrompt prompt, CancellationToken cancellationToken)
    {
        var started = Stopwatch.GetTimestamp();
        var answer = await model.CompleteAsync(prompt, agent.ProviderKey, cancellationToken);
        LogReplied(agent.Id, answer.IsFiltered, answer.Usage?.InputTokens, answer.Usage?.CachedInputTokens,
            answer.Usage?.CacheWriteTokens, answer.Usage?.OutputTokens, Stopwatch.GetElapsedTime(started).TotalMilliseconds);
        return answer;
    }

    private ChatOutcome Refuse(AgentContext agent, ChatRefusal refusal)
    {
        LogRefused(agent.Id, refusal.Code);
        return new ChatOutcome(Reply: null, refusal);
    }

    // Outcome, token counts and time only: conversation text is never logged.
    [LoggerMessage(LogLevel.Information, "Agent {Agent} replied (filtered: {Filtered}): {InputTokens} input tokens ({CachedInputTokens} cached, {CacheWriteTokens} written to cache), {OutputTokens} output tokens, {ElapsedMilliseconds} ms.")]
    private partial void LogReplied(AgentId agent, bool filtered, int? inputTokens, int? cachedInputTokens, int? cacheWriteTokens, int? outputTokens, double elapsedMilliseconds);

    [LoggerMessage(LogLevel.Information, "Agent {Agent} refused: {Code}.")]
    private partial void LogRefused(AgentId agent, string code);
}
