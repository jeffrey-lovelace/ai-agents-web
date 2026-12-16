using Microsoft.Extensions.Options;

namespace AgentesIa.Api.Contact;

public sealed class SpamFilterOptions
{
    public const string Section = "SpamFilter";

    /// <summary>Tiempo mínimo que una persona tarda en completar el formulario.</summary>
    public int MinElapsedMs { get; set; } = 3000;
}

/// <summary>Heurísticas simples anti-spam: honeypot y tiempo mínimo de llenado.</summary>
public sealed class SpamFilter(IOptions<SpamFilterOptions> options)
{
    public bool IsLikelySpam(ContactRequest request) =>
        !string.IsNullOrWhiteSpace(request.Website)
        || request.ElapsedMs < options.Value.MinElapsedMs;
}
