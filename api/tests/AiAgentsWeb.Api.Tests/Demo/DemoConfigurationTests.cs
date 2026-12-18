using AiAgentsWeb.Api.Demo;
using AiAgentsWeb.Api.Demo.Agent;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class DemoConfigurationTests
{
    [Theory]
    [InlineData(null, "DemoSpend", "Demo:Endpoint")]
    [InlineData("https://ai-test.openai.azure.com/", null, "Demo:SpendTableName")]
    public void Outside_Development_the_api_does_not_start_without_the_model_or_the_ledger(
        string? endpoint, string? spendTable, string missing)
    {
        using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder => builder
            .UseEnvironment("Production")
            .UseSetting("ContactStorage:TableServiceUri", "https://test.table.core.windows.net/")
            .UseSetting("Demo:Endpoint", endpoint)
            .UseSetting("Demo:SpendTableName", spendTable));

        var exception = Assert.Throws<InvalidOperationException>(() => factory.Services);

        Assert.Equal($"{missing} is required outside Development.", exception.Message);
    }

    [Fact]
    public void Worst_case_input_covers_the_longest_request_the_api_accepts()
    {
        // One token per character is more than any tokenizer gives for text; it is the bound the reservation uses.
        var longest = DemoClinicInstructions.Text.Length
            + (DemoMessageRequest.MaxVisitorMessages + 1) * DemoMessageRequest.MaxVisitorTextLength
            + DemoMessageRequest.MaxVisitorMessages * DemoMessageRequest.MaxAgentTextLength
            + DemoClinicInstructions.Context(new DemoPrompt("es", [], [.. Enumerable.Repeat("wed-09:00", DemoMessageRequest.MaxFreeSlots)], 400)).Length;

        Assert.True(new DemoOptions().WorstCaseInputTokens >= longest, $"{longest} characters need more than the default.");
    }
}
