using System.Text;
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
        // A token is at least one byte, and a UTF-16 character of the conversation is at most three in UTF-8.
        const int maxBytesPerCharacter = 3;
        var conversation = (DemoMessageRequest.MaxVisitorMessages + 1) * DemoMessageRequest.MaxVisitorTextLength
            + DemoMessageRequest.MaxVisitorMessages * DemoMessageRequest.MaxAgentTextLength;
        var context = DemoClinicInstructions.Context(
            new DemoPrompt("es", [], [.. Enumerable.Repeat("wed-09:00", DemoMessageRequest.MaxFreeSlots)], 400));
        var longest = Encoding.UTF8.GetByteCount(DemoClinicInstructions.Text) + conversation * maxBytesPerCharacter
            + Encoding.UTF8.GetByteCount(context);

        Assert.True(new DemoOptions().WorstCaseInputTokens >= longest, $"{longest} bytes need more than the default.");
    }
}
