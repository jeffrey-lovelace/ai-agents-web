using System.ComponentModel.DataAnnotations;

namespace AiAgentsWeb.Api.Demo;

/// <summary>Model, prices and limits of the live demo agent (ADR 8). Prices change, so they are configuration.</summary>
public sealed class DemoOptions
{
    public const string SectionName = "Demo";

    /// <summary>Foundry endpoint. Empty in Development, where a scripted agent answers.</summary>
    public Uri? Endpoint { get; init; }

    public string Deployment { get; init; } = "demo-agent";

    /// <summary>Table of the daily spend, in the contact storage account. Empty in Development.</summary>
    public string? SpendTableName { get; init; }

    [Range(typeof(decimal), "0", "100")]
    public decimal DailyLimitUsd { get; init; } = 0.25m;

    [Range(typeof(decimal), "0", "1000")]
    public decimal InputUsdPerMillionTokens { get; init; }

    [Range(typeof(decimal), "0", "1000")]
    public decimal CachedInputUsdPerMillionTokens { get; init; }

    [Range(typeof(decimal), "0", "1000")]
    public decimal OutputUsdPerMillionTokens { get; init; }

    /// <summary>
    /// Instructions plus the longest request the API accepts, at one token per UTF-8 byte (about 77,000 bytes with
    /// three-byte characters), rounded up. A test keeps it above that size.
    /// </summary>
    [Range(1, 100_000)]
    public int WorstCaseInputTokens { get; init; } = 80_000;

    [Range(50, 4_000)]
    public int MaxOutputTokens { get; init; } = 400;

    [Range(1, 120)]
    public int TimeoutSeconds { get; init; } = 20;

    [Range(1, 1_000)]
    public int VisitorConversationsPerDay { get; init; } = 3;

    [Range(1, 10_000)]
    public int VisitorMessagesPerDay { get; init; } = 36;
}
