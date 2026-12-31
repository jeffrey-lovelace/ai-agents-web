using System.Globalization;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>One table for all agents, partitioned by agent. It outlives a restart and is shared by every instance.</summary>
public sealed class TableUsageStore(CounterTable table) : IUsageStore
{
    public const string ConversationPrefix = "conversation-";

    public ISpendLedger LedgerOf(AgentId agent) => new TableSpendLedger(
        table, day => new CounterKey(agent.ToString(), string.Create(CultureInfo.InvariantCulture, $"spend-{day:yyyy-MM-dd}")));

    public IConversationAllowance ConversationsOf(AgentId agent) => new TableConversationAllowance(
        table, conversation => new CounterKey(agent.ToString(), ConversationPrefix + conversation));
}
