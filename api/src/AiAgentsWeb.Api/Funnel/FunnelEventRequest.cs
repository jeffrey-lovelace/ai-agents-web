using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace AiAgentsWeb.Api.Funnel;

/// <summary>
/// Body of <c>POST /api/funnel</c>. Every value is one of a closed list and other members are refused, so no free
/// text reaches the counters. Keep the lists in step with <c>web/src/app/core/funnel/</c> and the owner report.
/// </summary>
[JsonUnmappedMemberHandling(JsonUnmappedMemberHandling.Disallow)]
public sealed record FunnelEventRequest
{
    [Required, AllowedValues(
        "homeViewed", "packagesViewed", "guideViewed", "contactViewed", "guideStarted", "guideFinished",
        "packageSelected", "formStarted", "formSent", "formFailed")]
    public string Event { get; init; } = string.Empty;

    [Required, AllowedValues("es", "en", "pt")]
    public string Language { get; init; } = string.Empty;

    [Required, AllowedValues("direct", "search", "social", "other")]
    public string Source { get; init; } = string.Empty;
}
