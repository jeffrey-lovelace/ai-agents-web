using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>Gives each agent its own counts, and no way to those of another.</summary>
public interface IUsageStore
{
    ISpendLedger LedgerOf(AgentId agent);

    IConversationAllowance ConversationsOf(AgentId agent);
}
