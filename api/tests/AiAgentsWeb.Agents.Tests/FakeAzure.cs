using System.Collections.Concurrent;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Storage;
using AiAgentsWeb.Api.Tests.Demo;
using Azure;
using Azure.Security.KeyVault.Secrets;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace AiAgentsWeb.Agents.Tests;

/// <summary>What stays in Azure while the app restarts or runs twice: the container, the table and the vault.</summary>
internal sealed class FakeAzure
{
    public FakeContainer Container { get; } = new();

    public FakeTableClient Table { get; } = new();

    public FakeVault Vault { get; } = new();

    public void Add(TestAgent agent, string? providerKey)
    {
        Container.Files[$"{agent.Id}/{FolderAgentSource.ConfigurationFile}"] = agent.Files.Configuration;
        Container.Files[$"{agent.Id}/{FolderAgentSource.InformationFile}"] = agent.Files.Information;
        if (providerKey is not null)
        {
            Vault.Secrets[VaultAgentSecrets.ProviderKeyNameOf(agent.Id)] = providerKey;
        }
    }
}

internal sealed class FakeContainer : BlobContainerClient
{
    public ConcurrentDictionary<string, string> Files { get; } = new();

    public override AsyncPageable<BlobHierarchyItem> GetBlobsByHierarchyAsync(
        GetBlobsByHierarchyOptions options, CancellationToken cancellationToken = default)
    {
        var folders = Files.Keys.Where(path => path.Contains('/', StringComparison.Ordinal))
            .Select(path => path[..(path.IndexOf('/', StringComparison.Ordinal) + 1)]).Distinct().Order()
            .Select(prefix => BlobsModelFactory.BlobHierarchyItem(prefix, null));
        var loose = Files.Keys.Where(path => !path.Contains('/', StringComparison.Ordinal))
            .Select(path => BlobsModelFactory.BlobHierarchyItem(null, BlobsModelFactory.BlobItem(path)));
        return AsyncPageable<BlobHierarchyItem>.FromPages([Page<BlobHierarchyItem>.FromValues([.. folders, .. loose], null, null!)]);
    }

    public override BlobClient GetBlobClient(string blobName) => new FakeBlob(Files.GetValueOrDefault(blobName));

    private sealed class FakeBlob(string? text) : BlobClient
    {
        public override Task<Response<BlobDownloadResult>> DownloadContentAsync(CancellationToken cancellationToken) => text is null
            ? throw new RequestFailedException(404, "Simulated.")
            : Task.FromResult(Response.FromValue(BlobsModelFactory.BlobDownloadResult(BinaryData.FromString(text)), null!));
    }
}

internal sealed class FakeVault : SecretClient
{
    public ConcurrentDictionary<string, string> Secrets { get; } =
        new([new(VaultAgentSecrets.SigningKeyName, Convert.ToBase64String(new byte[Signer.MinKeyBytes]))]);

    public override Task<Response<KeyVaultSecret>> GetSecretAsync(
        string name, string? version = null, SecretContentType? outContentType = null, CancellationToken cancellationToken = default) => Secrets.TryGetValue(name, out var value)
            ? Task.FromResult(Response.FromValue(new KeyVaultSecret(name, value), null!))
            : throw new RequestFailedException(404, "Simulated.");
}
