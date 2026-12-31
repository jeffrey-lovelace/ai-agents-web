using System.Security.Cryptography;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Models;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>Development only: our own key for every agent, and a signing key that a restart replaces.</summary>
public sealed class LocalAgentSecrets(IOptions<OpenAiOptions> openAi) : IAgentSecrets
{
    public Task<byte[]> GetSigningKeyAsync(CancellationToken cancellationToken) =>
        Task.FromResult(RandomNumberGenerator.GetBytes(Signer.MinKeyBytes));

    public Task<string> GetProviderKeyAsync(AgentId agent, CancellationToken cancellationToken) =>
        Task.FromResult(openAi.Value.ApiKey);
}
