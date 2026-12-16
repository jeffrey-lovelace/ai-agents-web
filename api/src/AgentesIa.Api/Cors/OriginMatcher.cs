using System.Text.RegularExpressions;

namespace AgentesIa.Api.Cors;

/// <summary>
/// Decide si un origen puede llamar a la API. Acepta orígenes exactos y patrones con
/// <c>*</c>, que reemplaza a una sola etiqueta DNS (letras, números y guiones). Los
/// patrones sirven para los entornos de vista previa de Static Web Apps.
/// </summary>
public sealed class OriginMatcher
{
    private readonly HashSet<string> _origins;
    private readonly Regex[] _patterns;

    public OriginMatcher(IEnumerable<string> origins, IEnumerable<string> patterns)
    {
        _origins = new HashSet<string>(origins.Select(Normalize), StringComparer.OrdinalIgnoreCase);
        _patterns = [.. patterns.Select(ToRegex)];
    }

    public bool IsAllowed(string origin)
    {
        var normalized = Normalize(origin);
        return _origins.Contains(normalized) || _patterns.Any(p => p.IsMatch(normalized));
    }

    private static string Normalize(string origin) => origin.Trim().TrimEnd('/');

    private static Regex ToRegex(string pattern)
    {
        var escaped = Regex.Escape(Normalize(pattern)).Replace(@"\*", "[a-z0-9-]+", StringComparison.Ordinal);
        return new Regex($"^{escaped}$", RegexOptions.IgnoreCase | RegexOptions.CultureInvariant, TimeSpan.FromMilliseconds(100));
    }
}
