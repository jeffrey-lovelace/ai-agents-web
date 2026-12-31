namespace AiAgentsWeb.Agents.Chat;

/// <summary>Development only: everything is lost on restart, and with it the conversations.</summary>
public sealed class MemoryConversationAllowance : IConversationAllowance
{
    private readonly Lock _gate = new();
    private readonly Dictionary<string, int> _taken = [];

    public Task<int?> TryTakeAsync(string conversation, int limit, CancellationToken cancellationToken)
    {
        lock (_gate)
        {
            var taken = _taken.GetValueOrDefault(conversation);
            if (taken >= limit)
            {
                return Task.FromResult<int?>(null);
            }

            _taken[conversation] = taken + 1;
            return Task.FromResult<int?>(limit - taken - 1);
        }
    }

    public Task GiveBackAsync(string conversation, CancellationToken cancellationToken)
    {
        lock (_gate)
        {
            _taken[conversation]--;
        }

        return Task.CompletedTask;
    }
}
