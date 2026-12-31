using System.Diagnostics;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Configuration;
using AiAgentsWeb.Agents.Models;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// One turn of one agent. The history is checked first, then the limits: conversation, visitor, day. The request has
/// a valid shape. A message refused by a later limit is given back to its conversation, but one that reached the
/// provider counts even without an answer, because it may have been charged.
/// </summary>
public sealed partial class AgentService(
    IAgentModel model,
    ConversationSigner signer,
    TimeProvider timeProvider,
    IOptions<AgentsOptions> options,
    IOptions<OpenAiOptions> openAi,
    ILogger<AgentService> logger)
{
    // The first message has no conversation yet, so what is counted by conversation is what follows it.
    private const int MessagesAfterFirst = ChatRequestBody.MaxVisitorMessages - 1;

    private const decimal MicroUsdPerUsd = 1_000_000m;

    public async Task<ChatOutcome> ReplyAsync(
        AgentContext agent, ChatRequestBody request, string visitor, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(agent);
        ArgumentNullException.ThrowIfNull(request);
        if (signer.Check(agent, request) is { } untrusted)
        {
            return Refuse(agent, untrusted);
        }

        var conversation = request.Conversation?.Id;
        int? messagesLeft = MessagesAfterFirst;
        try
        {
            if (conversation is not null)
            {
                messagesLeft = await agent.Conversations.TryTakeAsync(conversation, MessagesAfterFirst, cancellationToken);
            }
        }
        catch (SpendLedgerException exception)
        {
            LogCountFailed(agent.Id, exception.Message);
            return Refuse(agent, ChatRefusal.LedgerUnavailable);
        }

        if (messagesLeft is null)
        {
            return Refuse(agent, ChatRefusal.ConversationLimit);
        }

        if (!agent.Allowance.TryTake(visitor, request.StartsConversation))
        {
            await GiveBackAsync(agent, conversation);
            return Refuse(agent, ChatRefusal.VisitorLimit);
        }

        var now = timeProvider.GetUtcNow();
        var prompt = new AgentPrompt(agent.Definition, request.Messages!, now, options.Value.MaxOutputTokens);
        var result = await new SpendGuard(agent.Ledger, logger).RunAsync(
            BudgetOf(prompt), token => CompleteAsync(agent, prompt, token), cancellationToken);
        if (result.Failure is { } failure)
        {
            if (failure is CallFailure.DailyLimit or CallFailure.LedgerUnavailable)
            {
                await GiveBackAsync(agent, conversation);
            }

            return Refuse(agent, ChatRefusal.From(failure));
        }

        var answer = result.Answer!;
        return new ChatOutcome(
            answer.IsFiltered
                ? new ChatReply(agent.Texts.Filtered, Conversation: null, messagesLeft.Value)
                : new ChatReply(answer.Text, signer.Sign(agent, request, answer.Text), messagesLeft.Value),
            Refusal: null);
    }

    // If it fails the message stays counted, which gives the visitor one less and never one more.
    private async Task GiveBackAsync(AgentContext agent, string? conversation)
    {
        if (conversation is null)
        {
            return;
        }

        try
        {
            await agent.Conversations.GiveBackAsync(conversation, CancellationToken.None);
        }
        catch (SpendLedgerException exception)
        {
            LogCountFailed(agent.Id, exception.Message);
        }
    }

    private CallBudget BudgetOf(AgentPrompt prompt)
    {
        var prices = openAi.Value.Prices;

        return new CallBudget(
            DateOnly.FromDateTime(prompt.Now.UtcDateTime),
            prices.WorstCostMicroUsd(prompt.InputTokenUpperBound, prompt.MaxOutputTokens),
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

    [LoggerMessage(LogLevel.Error, "Agent {Agent} could not count a message: {Reason}")]
    private partial void LogCountFailed(AgentId agent, string reason);

    [LoggerMessage(LogLevel.Information, "Agent {Agent} refused: {Code}.")]
    private partial void LogRefused(AgentId agent, string code);
}
