using Microsoft.Extensions.Logging;

namespace AiAgentsWeb.AgentCore;

/// <summary>
/// Runs a call to the model inside a daily spending limit. The most the call can cost is held before the model runs,
/// so calls running at the same time cannot pass the limit together. What stays held after a timeout or a
/// cancellation is charged as spent: the model may have run.
/// </summary>
public sealed partial class SpendGuard(ISpendLedger ledger, ILogger logger)
{
    /// <exception cref="OperationCanceledException">The token was cancelled.</exception>
    public async Task<CallResult<TAnswer>> RunAsync<TAnswer>(
        CallBudget budget, Func<CancellationToken, Task<TAnswer>> callModel, CancellationToken cancellationToken)
        where TAnswer : class, IBilledAnswer
    {
        ArgumentNullException.ThrowIfNull(budget);
        ArgumentNullException.ThrowIfNull(callModel);
        try
        {
            if (!await ledger.TryReserveAsync(budget.Day, budget.ReservedMicroUsd, budget.DailyLimitMicroUsd, cancellationToken))
            {
                return Failed<TAnswer>(CallFailure.DailyLimit);
            }
        }
        catch (SpendLedgerException exception)
        {
            LogLedgerFailed(exception.Message);
            return Failed<TAnswer>(CallFailure.LedgerUnavailable);
        }

        using var timeout = CancellationTokenSource.CreateLinkedTokenSource(cancellationToken);
        timeout.CancelAfter(budget.Timeout);
        try
        {
            var answer = await callModel(timeout.Token);
            await SettleAsync(budget, answer.Usage);
            return new CallResult<TAnswer>(answer, Failure: null);
        }
        catch (OperationCanceledException) when (timeout.IsCancellationRequested && !cancellationToken.IsCancellationRequested)
        {
            return Failed<TAnswer>(CallFailure.ProviderTimeout);
        }
        catch (ProviderException exception)
        {
            // The message names a status or a shape, never what the visitor wrote.
            LogProviderFailed(exception.Message);
            if (exception.Usage is null && !exception.ModelMayHaveRun)
            {
                await UpdateLedgerAsync(() => ledger.ReleaseAsync(budget.Day, budget.ReservedMicroUsd, CancellationToken.None));
            }
            else
            {
                await SettleAsync(budget, exception.Usage);
            }

            return Failed<TAnswer>(CallFailure.ProviderFailed);
        }
    }

    // A billed call without token counts keeps the reservation as spent.
    private Task SettleAsync(CallBudget budget, TokenUsage? usage) => usage is null
        ? Task.CompletedTask
        : UpdateLedgerAsync(() => ledger.SettleAsync(
            budget.Day, budget.ReservedMicroUsd, usage, budget.CostMicroUsd(usage), CancellationToken.None));

    // The model was already paid for, so these never use the request's token: a visitor who leaves must not
    // leave the ledger behind. If the ledger fails here the reservation stays, which overstates the spend and is safe.
    private async Task UpdateLedgerAsync(Func<Task> update)
    {
        try
        {
            await update();
        }
        catch (SpendLedgerException exception)
        {
            LogLedgerFailed(exception.Message);
        }
    }

    private static CallResult<TAnswer> Failed<TAnswer>(CallFailure failure)
        where TAnswer : class, IBilledAnswer => new(Answer: null, failure);

    [LoggerMessage(LogLevel.Error, "Spend ledger failed: {Reason}")]
    private partial void LogLedgerFailed(string reason);

    [LoggerMessage(LogLevel.Warning, "Provider failed: {Reason}")]
    private partial void LogProviderFailed(string reason);
}
