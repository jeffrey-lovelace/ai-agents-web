using AiAgentsWeb.Api.Configuration;

namespace AiAgentsWeb.Api.Funnel;

public sealed class FunnelRateLimitOptions : FixedWindowRateLimitOptions
{
    public const string SectionName = "FunnelRateLimit";

    /// <summary>A full visit sends about ten events, and an office can share one address.</summary>
    public FunnelRateLimitOptions() => PermitLimit = 60;
}
