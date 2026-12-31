using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// Counts the messages of each conversation of one agent, by its identifier and without any text. The signed history
/// alone would let a visitor go back to an earlier turn and start counting from there. Both methods throw
/// <see cref="SpendLedgerException"/> when the store fails.
/// </summary>
public interface IConversationAllowance
{
    /// <summary>Takes one of the <paramref name="limit"/> messages. Says how many are left, or null when there was none.</summary>
    Task<int?> TryTakeAsync(string conversation, int limit, CancellationToken cancellationToken);

    /// <summary>Returns a message taken that never went to the provider.</summary>
    Task GiveBackAsync(string conversation, CancellationToken cancellationToken);
}
