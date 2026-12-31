using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Agents.Configuration;

/// <summary>Where the agents are and the limits each of them has (ADR 13).</summary>
public sealed class AgentsOptions
{
    public const string SectionName = "Agents";

    [Required(ErrorMessage = "Set Agents:Folder to a folder outside the repository.")]
    public string Folder { get; init; } = "";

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
}
