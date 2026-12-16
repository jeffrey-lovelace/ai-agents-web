using AgentesIa.Api.Cors;

namespace AgentesIa.Api.Tests;

public sealed class OriginMatcherTests
{
    private readonly OriginMatcher _matcher = new(
        ["https://gentle-sky-0a1b.6.azurestaticapps.net", "https://www.example.com/"],
        ["https://gentle-sky-0a1b-*.eastus2.6.azurestaticapps.net"]);

    [Theory]
    [InlineData("https://gentle-sky-0a1b.6.azurestaticapps.net", true)]
    [InlineData("https://www.example.com", true)]
    [InlineData("https://gentle-sky-0a1b-12.eastus2.6.azurestaticapps.net", true)]
    [InlineData("http://gentle-sky-0a1b.6.azurestaticapps.net", false)]
    [InlineData("https://gentle-sky-0a1b-12.evil.com.eastus2.6.azurestaticapps.net", false)]
    [InlineData("https://gentle-sky-0a1b-12.eastus2.6.azurestaticapps.net.evil.com", false)]
    [InlineData("https://other-0a1b-12.eastus2.6.azurestaticapps.net", false)]
    [InlineData("https://evil.example.com", false)]
    public void Matches_exact_origins_and_single_label_wildcards(string origin, bool expected) =>
        Assert.Equal(expected, _matcher.IsAllowed(origin));
}
