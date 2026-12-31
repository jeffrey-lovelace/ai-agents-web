using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>Development only: everything is lost on restart.</summary>
public sealed class MemoryUsageStore : IUsageStore
{
    public ISpendLedger LedgerOf(AgentId agent) => new InMemorySpendLedger();

    public IConversationAllowance ConversationsOf(AgentId agent) => new MemoryConversationAllowance();
}
