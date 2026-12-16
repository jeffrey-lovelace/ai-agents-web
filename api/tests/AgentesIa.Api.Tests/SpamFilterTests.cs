using AgentesIa.Api.Contact;
using Microsoft.Extensions.Options;

namespace AgentesIa.Api.Tests;

public sealed class SpamFilterTests
{
    private readonly SpamFilter _filter = new(Options.Create(new SpamFilterOptions { MinElapsedMs = 3000 }));

    [Theory]
    [InlineData(null, 5000, false)]
    [InlineData("", 5000, false)]
    [InlineData("   ", 3000, false)]
    [InlineData("https://spam.example", 5000, true)]
    [InlineData(null, 2999, true)]
    [InlineData(null, 0, true)]
    public void Detects_honeypot_and_fast_submissions(string? website, long elapsedMs, bool expected)
    {
        var request = new ContactRequest { Website = website, ElapsedMs = elapsedMs };
        Assert.Equal(expected, _filter.IsLikelySpam(request));
    }
}
