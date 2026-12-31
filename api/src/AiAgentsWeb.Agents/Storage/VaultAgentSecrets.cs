using AiAgentsWeb.Agents.Agents;
using Azure;
using Azure.Security.KeyVault.Secrets;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>Secrets in Key Vault, which logs each read. The app can read them and nothing else.</summary>
public sealed class VaultAgentSecrets(SecretClient vault) : IAgentSecrets
{
    public const string SigningKeyName = "signing-key";

    public static string ProviderKeyNameOf(AgentId agent) => $"provider-key-{agent}";

    public async Task<byte[]> GetSigningKeyAsync(CancellationToken cancellationToken)
    {
        var secret = await vault.GetSecretAsync(SigningKeyName, cancellationToken: cancellationToken);
        var key = new byte[secret.Value.Value.Length];
        return Convert.TryFromBase64String(secret.Value.Value, key, out var length) && length >= Signer.MinKeyBytes
            ? key[..length]
            : throw new InvalidOperationException($"The secret {SigningKeyName} must be {Signer.MinKeyBytes} random bytes in Base64.");
    }

    public async Task<string> GetProviderKeyAsync(AgentId agent, CancellationToken cancellationToken)
    {
        var name = ProviderKeyNameOf(agent);
        try
        {
            var secret = await vault.GetSecretAsync(name, cancellationToken: cancellationToken);
            var key = secret.Value.Value.Trim();
            return key.Length > 0 ? key : throw new InvalidAgentException($"The secret {name} is empty.");
        }
        catch (RequestFailedException exception)
        {
            throw new InvalidAgentException($"The secret {name} is missing or cannot be read (status {exception.Status}).", exception);
        }
    }
}
