using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Chat;
using AiAgentsWeb.Agents.TestPage;
using AiAgentsWeb.Agents.Texts;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>
/// Everything one request may reach: a single agent, with a key, a ledger and limits of its own. Nothing else gives
/// access to them, so code that holds one agent cannot name another.
/// </summary>
public sealed class AgentContext(
    AgentDefinition definition,
    Signer signer,
    string providerKey,
    Uri? privacyUrl,
    ISpendLedger ledger,
    VisitorAllowance allowance,
    IConversationAllowance conversations,
    PasswordAttempts passwordAttempts) : IDisposable
{
    public AgentId Id => Definition.Id;

    public AgentDefinition Definition { get; } = definition;

    public AgentTexts Texts { get; } = AgentTexts.For(definition.Configuration);

    public Signer Signer { get; } = signer;

    /// <summary>Empty when no key is set and the scripted model answers.</summary>
    public string ProviderKey { get; } = providerKey;

    /// <summary>Null only in Development, while the privacy text is not published.</summary>
    public Uri? PrivacyUrl { get; } = privacyUrl;

    public ISpendLedger Ledger { get; } = ledger;

    public VisitorAllowance Allowance { get; } = allowance;

    public IConversationAllowance Conversations { get; } = conversations;

    public PasswordAttempts PasswordAttempts { get; } = passwordAttempts;

    public void Dispose()
    {
        Allowance.Dispose();
        PasswordAttempts.Dispose();
    }
}
