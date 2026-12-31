using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>One turn of a conversation, as the browser shows it.</summary>
public sealed record ChatMessage
{
    public const string VisitorRole = "visitor";
    public const string AgentRole = "agent";
    public const int MaxVisitorTextLength = 500;
    public const int MaxAgentTextLength = 1_500;

    [Required, AllowedValues(VisitorRole, AgentRole, ErrorMessage = "Role must be visitor or agent.")]
    public string? Role { get; init; }

    [Required, StringLength(MaxAgentTextLength)]
    public string? Text { get; init; }

    public bool IsFromVisitor => Role == VisitorRole;

    public static ChatMessage FromAgent(string text) => new() { Role = AgentRole, Text = text };
}
