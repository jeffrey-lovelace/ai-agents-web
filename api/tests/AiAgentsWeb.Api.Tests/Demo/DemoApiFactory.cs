using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo.Agent;
using AiAgentsWeb.Api.Demo.Spend;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace AiAgentsWeb.Api.Tests.Demo;

/// <summary>The API with a fake model, an in-memory ledger and a log that the test can read.</summary>
internal sealed class DemoApiFactory : WebApplicationFactory<Program>
{
    public FakeDemoChatClient ChatClient { get; } = new();

    public InMemorySpendLedger Ledger { get; } = new();

    public FlakyDemoSpendLedger Flaky => field ??= new FlakyDemoSpendLedger(Ledger);

    public CapturingLoggerProvider Logs { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("Demo:TimeoutSeconds", "1");
        builder.ConfigureLogging(logging => logging.AddProvider(Logs));
        builder.ConfigureTestServices(services =>
        {
            services.AddSingleton<IDemoChatClient>(ChatClient);
            services.AddSingleton<ISpendLedger>(Flaky);
        });
    }
}
