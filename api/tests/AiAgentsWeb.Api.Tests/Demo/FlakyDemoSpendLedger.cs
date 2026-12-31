using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;

namespace AiAgentsWeb.Api.Tests.Demo;

/// <summary>Passes calls to the real ledger, and fails the ones the test names as the store would.</summary>
internal sealed class FlakyDemoSpendLedger(ISpendLedger inner) : ISpendLedger
{
    public bool FailReserve { get; set; }

    public bool FailSettle { get; set; }

    public bool FailRelease { get; set; }

    public Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken) =>
        inner.GetSpentMicroUsdAsync(day, cancellationToken);

    public Task<bool> TryReserveAsync(DateOnly day, long reserveMicroUsd, long limitMicroUsd, CancellationToken cancellationToken) =>
        FailReserve ? throw Failure() : inner.TryReserveAsync(day, reserveMicroUsd, limitMicroUsd, cancellationToken);

    public Task SettleAsync(DateOnly day, long reservedMicroUsd, TokenUsage usage, long costMicroUsd, CancellationToken cancellationToken) =>
        FailSettle ? throw Failure() : inner.SettleAsync(day, reservedMicroUsd, usage, costMicroUsd, cancellationToken);

    public Task ReleaseAsync(DateOnly day, long reservedMicroUsd, CancellationToken cancellationToken) =>
        FailRelease ? throw Failure() : inner.ReleaseAsync(day, reservedMicroUsd, cancellationToken);

    private static SpendLedgerException Failure() => new("The spend ledger failed with status 503.");
}
