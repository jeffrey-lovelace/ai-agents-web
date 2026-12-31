using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Api.Demo;

/// <summary>Why the agent did not answer. The code is what the web reads; it never carries visitor text.</summary>
public sealed record DemoRefusal(int StatusCode, string Code)
{
    public static readonly DemoRefusal ConversationLimit = new(StatusCodes.Status429TooManyRequests, "conversation_limit");
    public static readonly DemoRefusal VisitorLimit = new(StatusCodes.Status429TooManyRequests, "visitor_limit");
    public static readonly DemoRefusal DailyLimit = new(StatusCodes.Status503ServiceUnavailable, "daily_limit");
    public static readonly DemoRefusal ProviderFailed = new(StatusCodes.Status502BadGateway, "provider_failed");
    public static readonly DemoRefusal LedgerUnavailable = new(StatusCodes.Status503ServiceUnavailable, "ledger_unavailable");
    public static readonly DemoRefusal ProviderTimeout = new(StatusCodes.Status504GatewayTimeout, "provider_timeout");

    public static DemoRefusal From(CallFailure failure) => failure switch
    {
        CallFailure.DailyLimit => DailyLimit,
        CallFailure.LedgerUnavailable => LedgerUnavailable,
        CallFailure.ProviderTimeout => ProviderTimeout,
        _ => ProviderFailed,
    };
}
