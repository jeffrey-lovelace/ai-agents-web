using System.Diagnostics;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Demo;

/// <summary>
/// One turn of the demo agent, with its limits in order: conversation, visitor, day. The request is already valid.
/// </summary>
public sealed partial class DemoAgentService(
    IDemoChatClient chatClient,
    ISpendLedger ledger,
    DemoPricing pricing,
    VisitorAllowance allowance,
    TimeProvider timeProvider,
    IOptions<DemoOptions> options,
    ILogger<DemoAgentService> logger)
{
    public async Task<DemoOutcome> ReplyAsync(DemoMessageRequest request, string visitor, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(request);
        var visitorMessages = request.VisitorMessageCount;
        if (visitorMessages > DemoMessageRequest.MaxVisitorMessages)
        {
            return Refuse(DemoRefusal.ConversationLimit);
        }

        if (!allowance.TryTake(visitor, request.StartsConversation))
        {
            return Refuse(DemoRefusal.VisitorLimit);
        }

        var today = DateOnly.FromDateTime(timeProvider.GetUtcNow().UtcDateTime);

        var prompt = DemoPrompt.From(request, options.Value.MaxOutputTokens);

        var budget = new CallBudget(
            today,
            pricing.ReservationMicroUsd(prompt),
            pricing.DailyLimitMicroUsd(),
            TimeSpan.FromSeconds(options.Value.TimeoutSeconds),
            pricing.CostMicroUsd);
        var result = await new SpendGuard(ledger, logger).RunAsync(budget, token => CompleteAsync(prompt, token), cancellationToken);
        if (result.Failure is { } failure)
        {
            return Refuse(DemoRefusal.From(failure));
        }

        var answer = result.Answer!;

        // The model may name a slot the visitor never had; only a free one counts as booked.
        var bookedSlot = request.FreeSlots!.Contains(answer.BookedSlot) ? answer.BookedSlot : null;
        return DemoOutcome.Replied(new DemoReply(
            answer.Reply, bookedSlot, DemoMessageRequest.MaxVisitorMessages - visitorMessages, answer.IsFiltered));
    }

    private async Task<DemoCompletion> CompleteAsync(DemoPrompt prompt, CancellationToken cancellationToken)
    {
        var started = Stopwatch.GetTimestamp();
        var answer = await chatClient.CompleteAsync(prompt, cancellationToken);
        LogReplied(DemoClinicInstructions.Version, answer.IsFiltered, answer.Usage?.InputTokens, answer.Usage?.CachedInputTokens,
            answer.Usage?.OutputTokens, Stopwatch.GetElapsedTime(started).TotalMilliseconds);
        return answer;
    }

    private DemoOutcome Refuse(DemoRefusal refusal)
    {
        LogRefused(refusal.Code);
        return DemoOutcome.Refused(refusal);
    }

    // Outcome, token counts and time only: conversation text is never logged (issue 15).
    [LoggerMessage(LogLevel.Information, "Demo agent replied with instructions {Version} (filtered: {Filtered}): {InputTokens} input tokens ({CachedInputTokens} cached), {OutputTokens} output tokens, {ElapsedMilliseconds} ms.")]
    private partial void LogReplied(string version, bool filtered, int? inputTokens, int? cachedInputTokens, int? outputTokens, double elapsedMilliseconds);

    [LoggerMessage(LogLevel.Information, "Demo agent refused: {Code}.")]
    private partial void LogRefused(string code);
}
