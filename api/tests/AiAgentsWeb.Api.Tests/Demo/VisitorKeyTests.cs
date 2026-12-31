using System.Net;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class VisitorKeyTests
{
    [Theory]
    [InlineData("203.0.113.7", "203.0.113.7")]
    [InlineData("::ffff:203.0.113.7", "203.0.113.7")]
    [InlineData("2001:db8:1:2:aaaa:bbbb:cccc:dddd", "2001:db8:1:2::/64")]
    [InlineData("2001:db8:1:2:1111:2222:3333:4444", "2001:db8:1:2::/64")]
    [InlineData("2001:db8:1:3::1", "2001:db8:1:3::/64")]
    public void Address_is_the_partition_of_its_visitor(string address, string expected)
    {
        Assert.Equal(expected, VisitorKey.From(IPAddress.Parse(address)));
    }

    [Fact]
    public void Missing_address_shares_one_partition()
    {
        Assert.Equal("unknown", VisitorKey.From(null));
    }
}
