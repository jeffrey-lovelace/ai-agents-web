using AiAgentsWeb.Agents.Configuration;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>One folder per agent, inside a folder outside the repository.</summary>
public sealed class FolderAgentSource(IOptions<AgentsOptions> options) : IAgentSource
{
    public const string ConfigurationFile = "agent.json";
    public const string InformationFile = "information.md";

    private readonly string _root = Path.GetFullPath(options.Value.Folder);

    public Task<IReadOnlyList<string>> ListAsync(CancellationToken cancellationToken) =>
        Task.FromResult<IReadOnlyList<string>>(
            [.. Directory.EnumerateDirectories(_root).Select(folder => Path.GetFileName(folder)).Order(StringComparer.Ordinal)]);

    public async Task<AgentFiles> ReadAsync(string name, CancellationToken cancellationToken) => new(
        await ReadFileAsync(name, ConfigurationFile, cancellationToken),
        await ReadFileAsync(name, InformationFile, cancellationToken));

    private async Task<string> ReadFileAsync(string name, string file, CancellationToken cancellationToken)
    {
        try
        {
            return await File.ReadAllTextAsync(Path.Combine(_root, name, file), cancellationToken);
        }
        catch (Exception exception) when (exception is IOException or UnauthorizedAccessException)
        {
            throw new InvalidAgentException($"{file} is missing or cannot be read.", exception);
        }
    }
}
