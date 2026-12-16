using System.ComponentModel.DataAnnotations;

namespace AgentesIa.Api.Contact;

/// <summary>Datos que envía el formulario "Agenda una llamada".</summary>
public sealed record ContactRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; init; } = string.Empty;

    [Required, EmailAddress, StringLength(254)]
    public string Email { get; init; } = string.Empty;

    [StringLength(150)]
    public string? Company { get; init; }

    [StringLength(30)]
    [RegularExpression(@"^[0-9+()\-.\s]*$", ErrorMessage = "El teléfono solo puede contener números, espacios y + ( ) - .")]
    public string? Phone { get; init; }

    [Required, StringLength(2000, MinimumLength = 10)]
    public string Message { get; init; } = string.Empty;

    /// <summary>Campo trampa (honeypot). Las personas no lo ven y lo dejan vacío.</summary>
    [StringLength(500)]
    public string? Website { get; init; }

    /// <summary>Milisegundos entre que se mostró el formulario y el envío.</summary>
    [Range(0, long.MaxValue)]
    public long ElapsedMs { get; init; }
}

/// <summary>Respuesta del endpoint de contacto.</summary>
public sealed record ContactResponse(string Id);
