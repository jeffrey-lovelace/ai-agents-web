using System.Text.Json.Nodes;
using AiAgentsWeb.Agents.Agents;

namespace AiAgentsWeb.Agents.Tests;

public sealed class AgentDefinitionTests
{
    private readonly TestAgent _agent = new("Taller Uno", "La revisión cuesta 15 USD.");

    [Fact]
    public void Complete_configuration_makes_an_agent()
    {
        var definition = AgentDefinition.Parse(_agent.Files);

        Assert.Equal(_agent.Id, definition.Id);
        Assert.Equal("La revisión cuesta 15 USD.", definition.Information);
    }

    [Theory]
    [InlineData("id")]
    [InlineData("businessName")]
    [InlineData("agentName")]
    [InlineData("language")]
    [InlineData("neverPromise")]
    [InlineData("handoffName")]
    [InlineData("handoffContact")]
    [InlineData("handoffHours")]
    [InlineData("outOfHoursMessage")]
    [InlineData("timeZone")]
    [InlineData("testPasswordHash")]
    public void Missing_field_is_named(string field)
    {
        _agent.Configuration.Remove(field);

        Assert.Contains(field, RejectionReason(), StringComparison.OrdinalIgnoreCase);
    }

    [Theory]
    [InlineData("id", "agent-1", "Id must")]
    [InlineData("language", "fr", "Language must")]
    [InlineData("timeZone", "La Paz", "TimeZone must")]
    [InlineData("testPasswordHash", "a password in plain text", "TestPasswordHash must")]
    public void Wrong_value_is_rejected_without_quoting_it(string field, string value, string reason)
    {
        _agent.Configuration[field] = value;

        var rejection = RejectionReason();

        Assert.Contains(reason, rejection, StringComparison.Ordinal);
        Assert.DoesNotContain(value, rejection, StringComparison.Ordinal);
    }

    [Fact]
    public void Empty_promise_is_rejected()
    {
        _agent.Configuration["neverPromise"] = new JsonArray("Descuentos", null);

        Assert.Contains("NeverPromise", RejectionReason(), StringComparison.Ordinal);
    }

    [Fact]
    public void Twenty_pages_are_the_most()
    {
        _agent.Information = new string('a', 60_000);
        Assert.Equal(60_000, AgentDefinition.Parse(_agent.Files).Information.Length);

        _agent.Information += "a";
        Assert.Contains("60001 characters", RejectionReason(), StringComparison.Ordinal);
    }

    [Fact]
    public void Agent_without_information_is_rejected()
    {
        _agent.Information = " \n ";

        Assert.Contains("The information has 0 characters", RejectionReason(), StringComparison.Ordinal);
    }

    [Fact]
    public void Placeholder_left_in_the_information_is_rejected()
    {
        _agent.Information = "Precio: {{PRICE}}";

        Assert.Contains("not filled in", RejectionReason(), StringComparison.Ordinal);
    }

    [Fact]
    public void Placeholder_left_in_the_configuration_is_rejected()
    {
        _agent.Configuration["handoffName"] = "{{HANDOFF_NAME}}";

        Assert.Contains("not filled in", RejectionReason(), StringComparison.Ordinal);
    }

    [Fact]
    public void Provider_key_pasted_in_the_configuration_is_rejected_without_quoting_it()
    {
        _agent.Configuration["apiKey"] = "sk-pasted";

        var rejection = RejectionReason();

        Assert.Contains("apiKey", rejection, StringComparison.Ordinal);
        Assert.DoesNotContain("sk-pasted", rejection, StringComparison.Ordinal);
    }

    [Fact]
    public void Broken_json_is_rejected()
    {
        var files = new AgentFiles("{ \"id\": ", _agent.Information);

        Assert.Throws<InvalidAgentException>(() => AgentDefinition.Parse(files));
    }

    private string RejectionReason() => Assert.Throws<InvalidAgentException>(() => AgentDefinition.Parse(_agent.Files)).Message;
}
