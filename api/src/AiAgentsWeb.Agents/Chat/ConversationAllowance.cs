using System.Threading.RateLimiting;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// Counts the messages of each conversation of one agent, by its identifier and without any text. The signed history
/// alone would let a visitor go back to an earlier turn and start counting from there. A message that got no answer
/// counts too, because the provider may have charged it.
/// </summary>
public sealed class ConversationAllowance(TimeSpan duration) : IDisposable
{
    // The first message has no conversation yet, so what is counted here is what follows it.
    public const int MessagesAfterFirst = ChatRequestBody.MaxVisitorMessages - 1;

    // A count starts after its conversation was issued and lasts as long, so it never ends before it.
    private readonly PartitionedRateLimiter<string> _messages = PartitionedRateLimiter.Create<string, string>(
        conversation => RateLimitPartition.GetFixedWindowLimiter(
            conversation,
            _ => new FixedWindowRateLimiterOptions { PermitLimit = MessagesAfterFirst, Window = duration }));

    /// <summary>Takes one message of a conversation, null for the first, and says how many are left.</summary>
    public bool TryTake(string? conversation, out int left)
    {
        left = MessagesAfterFirst;
        if (conversation is null)
        {
            return true;
        }

        using var message = _messages.AttemptAcquire(conversation);
        left = (int)(_messages.GetStatistics(conversation)?.CurrentAvailablePermits ?? 0);
        return message.IsAcquired;
    }

    public void Dispose() => _messages.Dispose();
}
