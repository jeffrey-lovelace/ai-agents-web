using System.Threading.RateLimiting;

namespace AiAgentsWeb.Agents.TestPage;

/// <summary>Slows down whoever guesses the password of one agent, by address. Kept in memory.</summary>
public sealed class PasswordAttempts : IDisposable
{
    public const int Limit = 5;
    public static readonly TimeSpan Window = TimeSpan.FromMinutes(5);

    private readonly PartitionedRateLimiter<string> _attempts = PartitionedRateLimiter.Create<string, string>(
        visitor => RateLimitPartition.GetFixedWindowLimiter(
            visitor,
            _ => new FixedWindowRateLimiterOptions { PermitLimit = Limit, Window = Window }));

    /// <summary>Takes an attempt before the password is checked, so attempts at the same time count too.</summary>
    public bool TryTake(string visitor, out TimeSpan wait)
    {
        using var attempt = _attempts.AttemptAcquire(visitor);
        wait = attempt.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter) ? retryAfter : TimeSpan.Zero;
        return attempt.IsAcquired;
    }

    public void Dispose() => _attempts.Dispose();
}
