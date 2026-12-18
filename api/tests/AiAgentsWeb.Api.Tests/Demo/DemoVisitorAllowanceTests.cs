using AiAgentsWeb.Api.Demo;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class DemoVisitorAllowanceTests
{
    [Fact]
    public void Refused_conversation_does_not_spend_a_message()
    {
        using var allowance = new DemoVisitorAllowance(Options.Create(new DemoOptions
        {
            VisitorConversationsPerDay = 1,
            VisitorMessagesPerDay = 2,
        }));

        Assert.True(allowance.TryTake("1.1.1.1", startsConversation: true));
        Assert.False(allowance.TryTake("1.1.1.1", startsConversation: true));
        Assert.True(allowance.TryTake("1.1.1.1", startsConversation: false));
        Assert.False(allowance.TryTake("1.1.1.1", startsConversation: false));
    }

    [Fact]
    public void Each_visitor_has_an_allowance_of_their_own()
    {
        using var allowance = new DemoVisitorAllowance(Options.Create(new DemoOptions
        {
            VisitorConversationsPerDay = 1,
            VisitorMessagesPerDay = 1,
        }));

        Assert.True(allowance.TryTake("1.1.1.1", startsConversation: true));
        Assert.True(allowance.TryTake("2.2.2.2", startsConversation: true));
    }
}
