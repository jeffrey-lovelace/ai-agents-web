namespace AiAgentsWeb.Api.Funnel.Storage;

public sealed class FunnelStorageOptions
{
    public const string SectionName = "FunnelStorage";

    public string TableName { get; init; } = "FunnelCounts";
}
