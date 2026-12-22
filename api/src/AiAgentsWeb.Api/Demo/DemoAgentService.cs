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

        // The worst case is held before the model runs, so calls running at the same time cannot pass the limit
        // together. What stays held after a timeout or a cancellation is charged as spent: the model may have run.
        var reserved = pricing.WorstCaseCallMicroUsd();
        try
        {
            if (!await ledger.TryReserveAsync(today, reserved, pricing.DailyLimitMicroUsd(), cancellationToken))
            {
                return Refuse(DemoRefusal.DailyLimit);
            }
        }
        catch (DemoLedgerException exception)
        {
            LogLedgerFailed(exception.Message);
            return Refuse(DemoRefusal.LedgerUnavailable);
        }

        var completion = await CompleteAsync(request, cancellationToken);
        if (completion.Refusal is { } refusal)
        {
            if (completion.Usage is { } failedUsage)
            {
                await SettleAsync(today, reserved, failedUsage);
            }
            else if (!completion.ModelMayHaveRun)
            {
                await ReleaseAsync(today, reserved);
            }

            return Refuse(refusal);
        }

        var answer = completion.Answer!;

        // A billed turn without token counts, as a filtered prompt, keeps the worst case as spent.
        if (answer.Usage is { } usage)
        {
            await SettleAsync(today, reserved, usage);
        }

        // The model may name a slot the visitor never had; only a free one counts as booked.
        var bookedSlot = request.FreeSlots!.Contains(answer.BookedSlot) ? answer.BookedSlot : null;
        return DemoOutcome.Replied(new DemoReply(
            answer.Reply, bookedSlot, DemoMessageRequest.MaxVisitorMessages - visitorMessages));
    }

    // The model was already paid for, so these never use the request's token: a visitor who leaves must not
    // leave the ledger behind. If the ledger fails here the reservation stays, which overstates the spend and is safe.
    private async Task SettleAsync(DateOnly day, long reserved, DemoTokenUsage usage)
    {
        try
        {
            await ledger.SettleAsync(day, reserved, usage, pricing.CostMicroUsd(usage), CancellationToken.None);
        }
        catch (DemoLedgerException exception)
        {
            LogLedgerFailed(exception.Message);
        }
    }

    private async Task ReleaseAsync(DateOnly day, long reserved)
    {
        try
        {
            await ledger.ReleaseAsync(day, reserved, CancellationToken.None);
        }
        catch (DemoLedgerException exception)
        {
            LogLedgerFailed(exception.Message);
        }
    }

    private async Task<Completion> CompleteAsync(DemoMessageRequest request, CancellationToken cancellationToken)
    {
        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(TimeSpan.FromSeconds(options.Value.TimeoutSeconds));
        var started = Stopwatch.GetTimestamp();

        try
        {
            var answer = await chatClient.CompleteAsync(DemoPrompt.From(request, options.Value.MaxOutputTokens), timeout.Token);
            LogReplied(DemoClinicInstructions.Version, answer.IsFiltered, answer.Usage?.InputTokens, answer.Usage?.CachedInputTokens,
                answer.Usage?.OutputTokens, Stopwatch.GetElapsedTime(started).TotalMilliseconds);
            return new Completion(answer);
        }
        catch (OperationCanceledException) when (timeout.IsCancellationRequested && !cancellationToken.IsCancellationRequested)
        {
            return new Completion(Refusal: DemoRefusal.ProviderTimeout, ModelMayHaveRun: true);
        }
        catch (DemoProviderException exception)
        {
            // The message names a status or a shape, never what the visitor wrote.
            LogProviderFailed(exception.Message);
            return new Completion(Refusal: DemoRefusal.ProviderFailed, ModelMayHaveRun: exception.ModelMayHaveRun, Usage: exception.Usage);
        }
        catch (HttpRequestException exception)
        {
            LogProviderFailed(exception.HttpRequestError.ToString());
            return new Completion(Refusal: DemoRefusal.ProviderFailed);
        }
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

    [LoggerMessage(LogLevel.Error, "Demo spend ledger failed: {Reason}")]
    private partial void LogLedgerFailed(string reason);

    [LoggerMessage(LogLevel.Warning, "Demo agent provider failed: {Reason}")]
    private partial void LogProviderFailed(string reason);

    /// <summary>What the call to the model gave: an answer, or why there is none and what it may have cost.</summary>
    private sealed record Completion(
        DemoCompletion? Answer = null, DemoRefusal? Refusal = null, bool ModelMayHaveRun = false, DemoTokenUsage? Usage = null);
}
