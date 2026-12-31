namespace AiAgentsWeb.AgentCore;

public enum CallFailure
{
    DailyLimit,
    LedgerUnavailable,
    ProviderFailed,
    ProviderTimeout,
}

/// <summary>The answer, or why there is none.</summary>
public sealed record CallResult<TAnswer>(TAnswer? Answer, CallFailure? Failure)
    where TAnswer : class, IBilledAnswer;
