using System.Diagnostics;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Demo;

/// <summary>
/// One turn of the demo agent, with its limits in order: conversation, visitor, day. The request is already valid.
/// </summary>
public sealed partial class DemoAgentService(
    IDemoChatClient chatClient,
    IDemoSpendLedger ledger,
    DemoPricing pricing,
    DemoVisitorAllowance allowance,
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
        var spent = await ledger.GetSpentMicroUsdAsync(today, cancellationToken);
        if (spent + pricing.WorstCaseCallMicroUsd() > pricing.DailyLimitMicroUsd())
        {
            return Refuse(DemoRefusal.DailyLimit);
        }

        var completion = await CompleteAsync(request, cancellationToken);
        if (completion.Refusal is { } refusal)
        {
            return Refuse(refusal);
        }

        var answer = completion.Answer!;
        await ledger.AddAsync(today, answer.Usage, pricing.CostMicroUsd(answer.Usage), cancellationToken);

        // The model may name a slot the visitor never had; only a free one counts as booked.
        var bookedSlot = request.FreeSlots!.Contains(answer.BookedSlot) ? answer.BookedSlot : null;
        return DemoOutcome.Replied(new DemoReply(
            answer.Reply, bookedSlot, DemoMessageRequest.MaxVisitorMessages - visitorMessages));
    }

    private async Task<(DemoCompletion? Answer, DemoRefusal? Refusal)> CompleteAsync(
        DemoMessageRequest request, CancellationToken cancellationToken)
    {
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(TimeSpan.FromSeconds(options.Value.TimeoutSeconds));
        var started = Stopwatch.GetTimestamp();

        try
        {
            var answer = await chatClient.CompleteAsync(DemoPrompt.From(request, options.Value.MaxOutputTokens), timeout.Token);
            LogReplied(DemoClinicInstructions.Version, answer.Usage.InputTokens, answer.Usage.CachedInputTokens,
                answer.Usage.OutputTokens, Stopwatch.GetElapsedTime(started).TotalMilliseconds);
            return (answer, null);
        }
        catch (OperationCanceledException) when (timeout.IsCancellationRequested && !cancellationToken.IsCancellationRequested)
        {
            return (null, DemoRefusal.ProviderTimeout);
        }
        catch (DemoProviderException exception)
        {
            // The message names a status or a shape, never what the visitor wrote.
            LogProviderFailed(exception.Message);
            return (null, DemoRefusal.ProviderFailed);
        }
        catch (HttpRequestException exception)
        {
            LogProviderFailed(exception.HttpRequestError.ToString());
            return (null, DemoRefusal.ProviderFailed);
        }
    }

    private DemoOutcome Refuse(DemoRefusal refusal)
    {
        LogRefused(refusal.Code);
        return DemoOutcome.Refused(refusal);
    }

    // Outcome, token counts and time only: conversation text is never logged (issue 15).
    [LoggerMessage(LogLevel.Information, "Demo agent replied with instructions {Version}: {InputTokens} input tokens ({CachedInputTokens} cached), {OutputTokens} output tokens, {ElapsedMilliseconds} ms.")]
    private partial void LogReplied(string version, int inputTokens, int cachedInputTokens, int outputTokens, double elapsedMilliseconds);

    [LoggerMessage(LogLevel.Information, "Demo agent refused: {Code}.")]
    private partial void LogRefused(string code);

    [LoggerMessage(LogLevel.Warning, "Demo agent provider failed: {Reason}")]
    private partial void LogProviderFailed(string reason);
}
