namespace AiAgentsWeb.AgentCore;

/// <summary>What one call may cost at most, against which day and limit, and how long it may take.</summary>
public sealed record CallBudget(
    DateOnly Day, long ReservedMicroUsd, long DailyLimitMicroUsd, TimeSpan Timeout, Func<TokenUsage, long> CostMicroUsd);
