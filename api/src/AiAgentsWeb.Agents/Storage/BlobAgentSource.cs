using AiAgentsWeb.Agents.Agents;
using Azure;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>One folder per agent in a private container, with the same files as on disk.</summary>
public sealed class BlobAgentSource(BlobContainerClient container) : IAgentSource
{
    private const string Separator = "/";
    private const char ByteOrderMark = '\uFEFF';

    public async Task<IReadOnlyList<string>> ListAsync(CancellationToken cancellationToken)
    {
        var names = new List<string>();
        var folders = container.GetBlobsByHierarchyAsync(
            new GetBlobsByHierarchyOptions { Delimiter = Separator }, cancellationToken);
        await foreach (var item in folders)
        {
            if (item.IsPrefix)
            {
                names.Add(item.Prefix.TrimEnd('/'));
            }
        }

        return names;
    }

    public async Task<AgentFiles> ReadAsync(string name, CancellationToken cancellationToken) => new(
        await ReadFileAsync(name, FolderAgentSource.ConfigurationFile, cancellationToken),
        await ReadFileAsync(name, FolderAgentSource.InformationFile, cancellationToken));

    private async Task<string> ReadFileAsync(string name, string file, CancellationToken cancellationToken)
    {
        try
        {
            var response = await container.GetBlobClient(name + Separator + file).DownloadContentAsync(cancellationToken);

            // Some editors write the mark at the start of the file, and it is not valid JSON.
            return response.Value.Content.ToString().TrimStart(ByteOrderMark);
        }
        catch (RequestFailedException exception)
        {
            throw new InvalidAgentException($"{file} is missing or cannot be read (status {exception.Status}).", exception);
        }
    }
}
