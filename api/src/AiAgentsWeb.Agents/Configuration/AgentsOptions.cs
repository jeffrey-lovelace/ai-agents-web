using System.ComponentModel.DataAnnotations;
using System.Net;

namespace AiAgentsWeb.Agents.Configuration;

/// <summary>Where the agents are and the limits each of them has (ADR 13).</summary>
public sealed class AgentsOptions : IValidatableObject
{
    public const string SectionName = "Agents";

    /// <summary>Where the agents are in Development. Elsewhere they come from the agents' storage.</summary>
    public string Folder { get; init; } = "";

    /// <summary>
    /// Address of the privacy text in each language an agent uses. Empty until that text is published, and then no
    /// agent is served outside Development.
    /// </summary>
    public IReadOnlyDictionary<string, Uri> PrivacyUrls { get; init; } = new Dictionary<string, Uri>();

    /// <summary>
    /// Networks of the proxy in front of the app, such as 10.0.0.0/8. Only their forwarded headers are believed.
    /// </summary>
    public IReadOnlyList<string> TrustedProxies { get; init; } = [];

    [Range(typeof(decimal), "0", "100")]
    public decimal DailyLimitUsd { get; init; } = 1m;

    [Range(50, 4_000)]
    public int MaxOutputTokens { get; init; } = 400;

    [Range(1, 120)]
    public int TimeoutSeconds { get; init; } = 30;

    [Range(1, 1_440)]
    public int ConversationMinutes { get; init; } = 60;

    /// <summary>Enough for one person to run the 30 questions of the test set twice.</summary>
    [Range(1, 1_000)]
    public int VisitorConversationsPerDay { get; init; } = 60;

    [Range(1, 10_000)]
    public int VisitorMessagesPerDay { get; init; } = 200;

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (PrivacyUrls.Values.Any(url => !url.IsAbsoluteUri || url.Scheme != Uri.UriSchemeHttps))
        {
            yield return new ValidationResult("Each address in Agents:PrivacyUrls starts with https://.");
        }

        if (TrustedProxies.Any(network => !IPNetwork.TryParse(network, out _)))
        {
            yield return new ValidationResult("Each network in Agents:TrustedProxies looks like 10.0.0.0/8.");
        }
    }
}
