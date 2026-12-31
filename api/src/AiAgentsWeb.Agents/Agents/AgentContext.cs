using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.TestPage;
using AiAgentsWeb.Agents.Texts;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>
/// Everything one request may reach: a single agent, with a key, a ledger and limits of its own. Nothing else gives
/// access to them, so code that holds one agent cannot name another.
/// </summary>
public sealed class AgentContext(
    AgentDefinition definition,
    string providerKey,
    ISpendLedger ledger,
    VisitorAllowance allowance,
    PasswordAttempts passwordAttempts) : IDisposable
{
    public AgentId Id => Definition.Id;

    public AgentDefinition Definition { get; } = definition;

    public AgentTexts Texts { get; } = AgentTexts.For(definition.Configuration);

    /// <summary>Empty when no key is set and the scripted model answers.</summary>
    public string ProviderKey { get; } = providerKey;

    public ISpendLedger Ledger { get; } = ledger;

    public VisitorAllowance Allowance { get; } = allowance;

    public PasswordAttempts PasswordAttempts { get; } = passwordAttempts;

    public void Dispose()
    {
        Allowance.Dispose();
        PasswordAttempts.Dispose();
    }
}
