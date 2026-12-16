namespace AgentesIa.Api.Contact;

/// <summary>Límites del formulario de contacto (RateLimit en la configuración).</summary>
public sealed class RateLimitOptions
{
    public const string Section = "RateLimit";
    public int PermitLimit { get; set; } = 5;
    public int WindowSeconds { get; set; } = 60;
}
