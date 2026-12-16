namespace AgentesIa.Api.Contact;

/// <summary>Destino de los contactos recibidos.</summary>
public interface IContactStore
{
    Task SaveAsync(ContactLead lead, CancellationToken cancellationToken);
}

/// <summary>
/// Implementación para desarrollo: solo registra que llegó un contacto, sin datos personales.
/// </summary>
public sealed partial class LoggingContactStore(ILogger<LoggingContactStore> logger) : IContactStore
{
    public Task SaveAsync(ContactLead lead, CancellationToken cancellationToken)
    {
        LogReceived(logger, lead.Id);
        return Task.CompletedTask;
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "Contacto {LeadId} recibido (almacenamiento no configurado).")]
    private static partial void LogReceived(ILogger logger, string leadId);
}
