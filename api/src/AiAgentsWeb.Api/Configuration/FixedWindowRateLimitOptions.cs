using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Api.Configuration;

/// <summary>How many requests one client may send in a window.</summary>
public abstract class FixedWindowRateLimitOptions
{
    [Range(1, 1000)]
    public int PermitLimit { get; init; }

    [Range(1, 1440)]
    public int WindowMinutes { get; init; } = 10;
}
