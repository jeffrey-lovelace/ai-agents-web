using Azure.Data.Tables;

namespace AgentesIa.Api.Contact;

public sealed class ContactStorageOptions
{
    public const string Section = "ContactStorage";

    /// <summary>Endpoint del servicio de tablas, por ejemplo https://cuenta.table.core.windows.net.</summary>
    public Uri? TableEndpoint { get; set; }

    public string TableName { get; set; } = "contacts";
}

/// <summary>
/// Guarda los contactos en Azure Table Storage. Se autentica con identidad administrada
/// (DefaultAzureCredential), así que no necesita claves ni cadenas de conexión.
/// </summary>
public sealed class TableContactStore(TableClient table) : IContactStore
{
    public async Task SaveAsync(ContactLead lead, CancellationToken cancellationToken)
    {
        var entity = new TableEntity(lead.ReceivedAt.ToString("yyyy-MM", System.Globalization.CultureInfo.InvariantCulture), lead.Id)
        {
            ["ReceivedAt"] = lead.ReceivedAt,
            ["Name"] = lead.Name,
            ["Email"] = lead.Email,
            ["Company"] = lead.Company,
            ["Phone"] = lead.Phone,
            ["Message"] = lead.Message,
        };
        await table.AddEntityAsync(entity, cancellationToken);
    }
}
