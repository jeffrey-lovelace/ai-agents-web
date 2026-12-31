using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using AiAgentsWeb.Agents.Agents;

namespace AiAgentsWeb.Agents;

/// <summary>
/// Signs what the browser keeps for us. The key is made when the app starts and never leaves its memory, so a
/// restart ends every conversation and test session.
/// </summary>
public sealed class Signer
{
    private readonly byte[] _key = RandomNumberGenerator.GetBytes(HMACSHA256.HashSizeInBytes);

    /// <summary>The purpose keeps a signature made for one use from being valid in another.</summary>
    public string Sign(string purpose, AgentId agent, params string[] parts)
    {
        // As a JSON array, so text cannot move from one part to the next and keep the signature.
        string[] content = [purpose, agent.ToString(), .. parts];
        return Convert.ToHexStringLower(HMACSHA256.HashData(_key, JsonSerializer.SerializeToUtf8Bytes(content)));
    }

    public bool IsSignature(string? signature, string purpose, AgentId agent, params string[] parts) =>
        CryptographicOperations.FixedTimeEquals(
            Encoding.UTF8.GetBytes(signature ?? ""), Encoding.UTF8.GetBytes(Sign(purpose, agent, parts)));
}
