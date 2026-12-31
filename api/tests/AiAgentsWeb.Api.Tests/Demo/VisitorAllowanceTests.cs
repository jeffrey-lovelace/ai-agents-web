using AiAgentsWeb.AgentCore;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class VisitorAllowanceTests
{
    [Fact]
    public void Refused_conversation_does_not_spend_a_message()
    {
        using var allowance = new VisitorAllowance(1, 2);

        Assert.True(allowance.TryTake("1.1.1.1", startsConversation: true));
        Assert.False(allowance.TryTake("1.1.1.1", startsConversation: true));
        Assert.True(allowance.TryTake("1.1.1.1", startsConversation: false));
        Assert.False(allowance.TryTake("1.1.1.1", startsConversation: false));
    }

    [Fact]
    public void Each_visitor_has_an_allowance_of_their_own()
    {
        using var allowance = new VisitorAllowance(1, 1);

        Assert.True(allowance.TryTake("1.1.1.1", startsConversation: true));
        Assert.True(allowance.TryTake("2.2.2.2", startsConversation: true));
    }
}
