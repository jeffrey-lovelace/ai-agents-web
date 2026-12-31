using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

namespace AiAgentsWeb.Agents.Agents;

/// <summary>A valid agent: its configuration and the only information it may answer from.</summary>
public sealed partial record AgentDefinition(AgentId Id, AgentConfiguration Configuration, string Information)
{
    /// <summary>20 pages of about 3,000 characters.</summary>
    public const int MaxInformationLength = 60_000;

    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        // A misspelled field, or a key pasted here, is an error and not something ignored.
        UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow,
    };

    /// <exception cref="InvalidAgentException">The files do not make a complete agent.</exception>
    public static AgentDefinition Parse(AgentFiles files)
    {
        ArgumentNullException.ThrowIfNull(files);
        if (Placeholder().IsMatch(files.Configuration) || Placeholder().IsMatch(files.Information))
        {
            throw new InvalidAgentException("A {{PLACEHOLDER}} is not filled in.");
        }

        var configuration = ParseConfiguration(files.Configuration);
        var results = new List<ValidationResult>();
        if (!Validator.TryValidateObject(configuration, new ValidationContext(configuration), results, validateAllProperties: true))
        {
            throw new InvalidAgentException(string.Join(' ', results.Select(result => result.ErrorMessage)));
        }

        var information = files.Information.ReplaceLineEndings("\n").Trim();
        if (information.Length is 0 or > MaxInformationLength)
        {
            throw new InvalidAgentException(
                $"The information has {information.Length} characters. It needs 1 to {MaxInformationLength} (20 pages).");
        }

        return AgentId.TryParse(configuration.Id, out var id)
            ? new AgentDefinition(id, configuration, information)
            : throw new InvalidAgentException("Id must be the 32 characters that new-agent wrote.");
    }

    private static AgentConfiguration ParseConfiguration(string json)
    {
        try
        {
            return JsonSerializer.Deserialize<AgentConfiguration>(json, JsonOptions)
                ?? throw new InvalidAgentException("The configuration is empty.");
        }
        catch (JsonException exception)
        {
            throw new InvalidAgentException(
                $"The configuration is not valid at {exception.Path ?? "$"}, line {exception.LineNumber + 1}.", exception);
        }
    }

    [GeneratedRegex(@"\{\{[^{}]*\}\}", RegexOptions.CultureInvariant, 1_000)]
    private static partial Regex Placeholder();
}
