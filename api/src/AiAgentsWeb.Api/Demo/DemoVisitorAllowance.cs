using System.Threading.RateLimiting;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Demo;

/// <summary>
/// Conversations and messages a visitor may start in a day, by IP address. Kept in memory, so a restart resets
/// it; the daily spending limit is the hard guard (ADR 8).
/// </summary>
public sealed class DemoVisitorAllowance : IDisposable
{
    private static readonly TimeSpan Day = TimeSpan.FromDays(1);

    private readonly PartitionedRateLimiter<string> _conversations;
    private readonly PartitionedRateLimiter<string> _messages;

    public DemoVisitorAllowance(IOptions<DemoOptions> options)
    {
        ArgumentNullException.ThrowIfNull(options);
        _conversations = PerVisitor(options.Value.VisitorConversationsPerDay);
        _messages = PerVisitor(options.Value.VisitorMessagesPerDay);
    }

    /// <summary>Takes one message, and one conversation when the message starts one. Takes nothing when refused.</summary>
    public bool TryTake(string visitor, bool startsConversation)
    {
        // Messages are checked first without taking one, so a refused conversation does not spend a message.
        if (_messages.GetStatistics(visitor)?.CurrentAvailablePermits == 0)
        {
            return false;
        }

        if (startsConversation)
        {
            using var conversation = _conversations.AttemptAcquire(visitor);
            if (!conversation.IsAcquired)
            {
                return false;
            }
        }

        using var message = _messages.AttemptAcquire(visitor);
        return message.IsAcquired;
    }

    public void Dispose()
    {
        _conversations.Dispose();
        _messages.Dispose();
    }

    private static PartitionedRateLimiter<string> PerVisitor(int permitsPerDay) =>
        PartitionedRateLimiter.Create<string, string>(visitor => RateLimitPartition.GetFixedWindowLimiter(
            visitor,
            _ => new FixedWindowRateLimiterOptions { PermitLimit = permitsPerDay, Window = Day }));
}
