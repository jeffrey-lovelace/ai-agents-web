using AiAgentsWeb.Api.Demo.Agent;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>
/// What the demo agent spent each UTC day. Counts only, never conversation text. A call reserves its worst case
/// before the model runs and settles the real cost after, so concurrent calls cannot pass the limit together.
/// Every method throws <see cref="DemoLedgerException"/> when the store fails.
/// </summary>
public interface IDemoSpendLedger
{
    Task<long> GetSpentMicroUsdAsync(DateOnly day, CancellationToken cancellationToken);

    /// <summary>Adds the amount to the day when the total stays within the limit; false, and nothing added, otherwise.</summary>
    Task<bool> TryReserveAsync(DateOnly day, long reserveMicroUsd, long limitMicroUsd, CancellationToken cancellationToken);

    /// <summary>Replaces a reservation (zero for none) with what the call really cost.</summary>
    Task SettleAsync(DateOnly day, long reservedMicroUsd, DemoTokenUsage usage, long costMicroUsd, CancellationToken cancellationToken);

    /// <summary>Gives a reservation back, for a call that cannot have cost anything.</summary>
    Task ReleaseAsync(DateOnly day, long reservedMicroUsd, CancellationToken cancellationToken);
}
