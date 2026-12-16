namespace AiAgentsWeb.Api.Contact.Storage;

public sealed class ContactStorageOptions
{
    public const string SectionName = "ContactStorage";

    public Uri? TableServiceUri { get; init; }

    public string TableName { get; init; } = "ContactSubmissions";
}
