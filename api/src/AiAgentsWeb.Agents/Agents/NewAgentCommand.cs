using AiAgentsWeb.Agents.Configuration;
using AiAgentsWeb.Agents.TestPage;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>
/// Starts an agent from the invented example, with an identifier and a test password of its own. The password is
/// shown once and only its hash is written.
/// </summary>
public sealed class NewAgentCommand(IOptions<AgentsOptions> options)
{
    public const string Name = "new-agent";

    private static readonly string ExampleFolder = Path.Combine(AppContext.BaseDirectory, "Example");

    public int Run(string? agentName, TextWriter output)
    {
        ArgumentNullException.ThrowIfNull(output);
        if (string.IsNullOrWhiteSpace(agentName) || agentName.StartsWith('-') || Path.GetFileName(agentName) != agentName)
        {
            output.WriteLine($"Usage: {Name} <folder name> --Agents:Folder=<folder outside the repository>");
            return 1;
        }

        var folder = Path.Combine(Path.GetFullPath(options.Value.Folder), agentName);
        if (Directory.Exists(folder))
        {
            output.WriteLine($"{folder} already exists.");
            return 1;
        }

        var id = AgentId.New();
        var password = TestPassword.New();
        var configuration = File.ReadAllText(Path.Combine(ExampleFolder, FolderAgentSource.ConfigurationFile))
            .Replace("{{AGENT_ID}}", id.ToString(), StringComparison.Ordinal)
            .Replace("{{TEST_PASSWORD_HASH}}", TestPassword.Hash(password), StringComparison.Ordinal);

        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, FolderAgentSource.ConfigurationFile), configuration);
        File.Copy(
            Path.Combine(ExampleFolder, FolderAgentSource.InformationFile),
            Path.Combine(folder, FolderAgentSource.InformationFile));

        output.WriteLine($"Created {folder}");
        output.WriteLine($"Test page: {TestPageEndpoints.PathOf(id)}");
        output.WriteLine($"Password, shown only now: {password}");
        return 0;
    }
}
