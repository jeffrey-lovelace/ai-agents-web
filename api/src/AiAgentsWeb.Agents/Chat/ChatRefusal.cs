using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>Why the agent did not answer. It never carries visitor text.</summary>
public sealed record ChatRefusal(int StatusCode, string Code)
{
    public static readonly ChatRefusal ConversationInvalid = new(StatusCodes.Status400BadRequest, "conversation_invalid");
    public static readonly ChatRefusal ConversationExpired = new(StatusCodes.Status410Gone, "conversation_expired");
    public static readonly ChatRefusal ConversationLimit = new(StatusCodes.Status429TooManyRequests, "conversation_limit");
    public static readonly ChatRefusal VisitorLimit = new(StatusCodes.Status429TooManyRequests, "visitor_limit");
    public static readonly ChatRefusal DailyLimit = new(StatusCodes.Status503ServiceUnavailable, "daily_limit");
    public static readonly ChatRefusal LedgerUnavailable = new(StatusCodes.Status503ServiceUnavailable, "ledger_unavailable");
    public static readonly ChatRefusal ProviderFailed = new(StatusCodes.Status502BadGateway, "provider_failed");
    public static readonly ChatRefusal ProviderTimeout = new(StatusCodes.Status504GatewayTimeout, "provider_timeout");

    public static ChatRefusal From(CallFailure failure) => failure switch
    {
        CallFailure.DailyLimit => DailyLimit,
        CallFailure.LedgerUnavailable => LedgerUnavailable,
        CallFailure.ProviderTimeout => ProviderTimeout,
        _ => ProviderFailed,
    };
}
