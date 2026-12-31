using System.Globalization;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Configuration;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// Issues conversations and signs each agent turn over the agent, the conversation, its expiry and the whole history
/// up to that turn. The signature of the last turn therefore covers every earlier one.
/// </summary>
public sealed class ConversationSigner(TimeProvider timeProvider, IOptions<AgentsOptions> options)
{
    private const string Purpose = "conversation";

    /// <summary>Why the history before the last message cannot be trusted, or null when it can.</summary>
    public ChatRefusal? Check(AgentContext agent, ChatRequestBody request)
    {
        ArgumentNullException.ThrowIfNull(agent);
        ArgumentNullException.ThrowIfNull(request);
        if (request.Conversation is not { } conversation)
        {
            return null;
        }

        var history = request.Messages!.SkipLast(1);
        if (!agent.Signer.IsSignature(conversation.Signature, Purpose, agent.Id, Parts(conversation.Id!, conversation.ExpiresAt, history)))
        {
            return ChatRefusal.ConversationInvalid;
        }

        return conversation.ExpiresAt <= timeProvider.GetUtcNow().ToUnixTimeSeconds() ? ChatRefusal.ConversationExpired : null;
    }

    /// <summary>Signs the reply to a request already checked, and issues the conversation when it is the first.</summary>
    public Conversation Sign(AgentContext agent, ChatRequestBody request, string reply)
    {
        ArgumentNullException.ThrowIfNull(agent);
        ArgumentNullException.ThrowIfNull(request);
        var id = request.Conversation?.Id ?? Guid.NewGuid().ToString("N");
        var expiresAt = request.Conversation?.ExpiresAt
            ?? timeProvider.GetUtcNow().AddMinutes(options.Value.ConversationMinutes).ToUnixTimeSeconds();
        var history = request.Messages!.Append(ChatMessage.FromAgent(reply));

        return new Conversation(id, expiresAt, agent.Signer.Sign(Purpose, agent.Id, Parts(id, expiresAt, history)));
    }

    private static string[] Parts(string id, long expiresAt, IEnumerable<ChatMessage> history) =>
    [
        id,
        expiresAt.ToString(CultureInfo.InvariantCulture),
        .. history.SelectMany(message => new[] { message.Role!, message.Text! }),
    ];
}
