using AiAgentsWeb.Api.Contact.Spam;

namespace AiAgentsWeb.Api.Tests.Contact;

public sealed class SpamRuleTests
{
    [Theory]
    [InlineData(null, false)]
    [InlineData("", false)]
    [InlineData("https://spam.example", true)]
    public void Honeypot_flags_only_filled_field(string? website, bool expected) =>
        Assert.Equal(expected, new HoneypotRule().IsSpam(ContactRequests.Valid() with { Website = website }));

    [Theory]
    [InlineData(-1, true)]
    [InlineData(0, true)]
    [InlineData(1_999, true)]
    [InlineData(2_000, false)]
    public void Minimum_fill_time_flags_instant_submissions(long elapsed, bool expected) =>
        Assert.Equal(
            expected,
            new MinimumFillTimeRule().IsSpam(ContactRequests.Valid() with { ElapsedMilliseconds = elapsed }));
}
