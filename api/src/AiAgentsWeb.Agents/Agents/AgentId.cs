using System.Security.Cryptography;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>The random public identifier of an agent. A type of its own, so no other text can stand for an agent.</summary>
public readonly record struct AgentId
{
    private const int Length = 32;

    private readonly string _value;

    private AgentId(string value) => _value = value;

    public static AgentId New() => new(RandomNumberGenerator.GetHexString(Length, lowercase: true));

    public static bool TryParse(string? text, out AgentId id)
    {
        var isValid = text?.Length == Length && text.All(char.IsAsciiHexDigitLower);
        id = isValid ? new AgentId(text!) : default;
        return isValid;
    }

    public override string ToString() => _value;
}
