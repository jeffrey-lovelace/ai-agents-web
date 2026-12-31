using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>One row per conversation, in the place that <paramref name="keyOf"/> gives it.</summary>
public sealed class TableConversationAllowance(CounterTable table, Func<string, CounterKey> keyOf) : IConversationAllowance
{
    private const string Messages = nameof(Messages);

    public async Task<int?> TryTakeAsync(string conversation, int limit, CancellationToken cancellationToken)
    {
        var left = 0;
        var isTaken = await table.UpdateAsync(keyOf(conversation), row =>
        {
            var taken = row.GetInt32(Messages) ?? 0;
            left = limit - taken - 1;
            row[Messages] = taken + 1;
            return taken < limit;
        }, cancellationToken);
        return isTaken ? left : null;
    }

    public Task GiveBackAsync(string conversation, CancellationToken cancellationToken) =>
        table.UpdateAsync(keyOf(conversation), row =>
        {
            row[Messages] = row.GetInt32(Messages) - 1;
            return true;
        }, cancellationToken);
}
