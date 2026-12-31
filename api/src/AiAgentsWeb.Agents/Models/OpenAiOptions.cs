using System.ComponentModel.DataAnnotations;
using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Agents.Models;

/// <summary>
/// Model and prices of the OpenAI API, from https://developers.openai.com/api/docs/pricing (read 2026-12-31).
/// </summary>
public sealed class OpenAiOptions
{
    public const string SectionName = "OpenAi";

    /// <summary>From user secrets or the variable OpenAi__ApiKey, never from a file here. Empty for the scripted model.</summary>
    public string ApiKey { get; init; } = "";

    [Required]
    public string Model { get; init; } = "";

    [Range(typeof(decimal), "0.001", "1000")]
    public decimal InputUsdPerMillionTokens { get; init; }

    [Range(typeof(decimal), "0.001", "1000")]
    public decimal CachedInputUsdPerMillionTokens { get; init; }

    [Range(typeof(decimal), "0.001", "1000")]
    public decimal CacheWriteUsdPerMillionTokens { get; init; }

    [Range(typeof(decimal), "0.001", "1000")]
    public decimal OutputUsdPerMillionTokens { get; init; }

    public TokenPrices Prices => new(
        InputUsdPerMillionTokens, CachedInputUsdPerMillionTokens, CacheWriteUsdPerMillionTokens, OutputUsdPerMillionTokens);
}
