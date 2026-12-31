using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Agents.Chat;

/// <summary>
/// What the server issues with an agent turn and the browser sends back with the next message: which conversation it
/// is, when it ends (Unix seconds) and the signature of everything said up to that turn.
/// </summary>
public sealed record Conversation(
    [property: Required, StringLength(64)] string? Id,
    long ExpiresAt,
    [property: Required, StringLength(64)] string? Signature);
