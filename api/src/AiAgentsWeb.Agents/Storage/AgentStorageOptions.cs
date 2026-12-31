using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Agents.Storage;

/// <summary>Where the agents are kept in Azure. All of it is required outside Development.</summary>
public sealed class AgentStorageOptions
{
    public const string SectionName = "AgentStorage";

    [Required]
    public Uri? BlobServiceUri { get; init; }

    [Required]
    public string? ContainerName { get; init; }

    [Required]
    public Uri? TableServiceUri { get; init; }

    [Required]
    public string? TableName { get; init; }

    [Required]
    public Uri? VaultUri { get; init; }
}
