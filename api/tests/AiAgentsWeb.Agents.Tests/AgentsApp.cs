using System.Net;
using System.Net.Http.Json;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;
using AiAgentsWeb.Agents.TestPage;
using AiAgentsWeb.Api.Tests.Demo;
using Azure.Security.KeyVault.Secrets;
using Azure.Storage.Blobs;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace AiAgentsWeb.Agents.Tests;

/// <summary>The agent app with agents of the test, in a folder of its own, and a stand-in for OpenAI.</summary>
internal sealed class AgentsApp : WebApplicationFactory<Program>
{
    public const string ProviderKey = "sk-marker-5f1d2c";

    /// <summary>Runs the app as in production, over these stand-ins.</summary>
    public FakeAzure? Azure { get; init; }

    /// <summary>Where the requests seem to come from.</summary>
    public IPAddress RemoteAddress { get; set; } = IPAddress.Loopback;

    private readonly Dictionary<string, string> _settings = new() { ["OpenAi:ApiKey"] = ProviderKey };

    public string Folder { get; } = Directory.CreateTempSubdirectory("agents-").FullName;

    public StubOpenAi OpenAi { get; } = new();

    public CapturingLoggerProvider Logs { get; } = new();

    public TestClock Clock { get; } = new();

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public AgentsApp With(params TestAgent[] agents)
    {
        foreach (var agent in agents)
        {
            agent.WriteTo(Path.Combine(Folder, agent.Id.ToString()));
        }

        return this;
    }

    public AgentsApp Setting(string name, string value)
    {
        _settings[name] = value;
        return this;
    }

    public ISpendLedger LedgerOf(TestAgent agent) => Services.GetRequiredService<AgentCatalog>().Find(agent.Id)!.Ledger;

    public Task<long> SpentAsync(TestAgent agent) =>
        LedgerOf(agent).GetSpentMicroUsdAsync(DateOnly.FromDateTime(Clock.GetUtcNow().UtcDateTime), CancellationToken);

    public static Task<HttpResponseMessage> EnterAsync(HttpClient client, TestAgent agent, string password)
    {
        var form = new FormUrlEncodedContent([new(TestPageEndpoints.PasswordField, password)]);
        return client.PostAsync(new Uri(TestPageEndpoints.PathOf(agent.Id), UriKind.Relative), form, CancellationToken);
    }

    /// <summary>A browser that has typed the password of the agent.</summary>
    public async Task<HttpClient> OpenAsync(TestAgent agent)
    {
        var client = CreateClient();
        using var response = await EnterAsync(client, agent, agent.Password);
        response.EnsureSuccessStatusCode();
        return client;
    }

    public static Task<HttpResponseMessage> SendAsync(HttpClient client, TestAgent agent, ChatRequestBody body) =>
        client.PostAsJsonAsync($"{TestPageEndpoints.PathOf(agent.Id)}/messages", body, CancellationToken);

    /// <summary>Sends a message after the conversation so far, and returns the conversation with its answer.</summary>
    public static async Task<ChatRequestBody> AskAsync(HttpClient client, TestAgent agent, string text, ChatRequestBody? soFar = null)
    {
        var body = Next(soFar, text);
        using var response = await SendAsync(client, agent, body);
        response.EnsureSuccessStatusCode();
        var reply = (await response.Content.ReadFromJsonAsync<ChatReply>(CancellationToken))!;
        return new ChatRequestBody { Conversation = reply.Conversation, Messages = [.. body.Messages!, ChatMessage.FromAgent(reply.Reply)] };
    }

    public static ChatRequestBody Next(ChatRequestBody? soFar, string text) => new()
    {
        Conversation = soFar?.Conversation,
        Messages = [.. soFar?.Messages ?? [], new ChatMessage { Role = ChatMessage.VisitorRole, Text = text }],
    };

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("Agents:Folder", Folder);
        builder.UseEnvironment(Azure is null ? "Development" : "Production");
        foreach (var (name, value) in _settings)
        {
            builder.UseSetting(name, value);
        }

        // Everything is captured, so a leak at any level fails the tests that look for one.
        builder.ConfigureLogging(logging => logging.ClearProviders().AddProvider(Logs).AddFilter(null, LogLevel.Trace));
        builder.ConfigureTestServices(services =>
        {
            services.AddSingleton<TimeProvider>(Clock);
            services.AddSingleton<IStartupFilter>(new RemoteAddressFilter(this));
            if (Azure is not null)
            {
                services.AddSingleton<BlobContainerClient>(Azure.Container);
                services.AddSingleton<SecretClient>(Azure.Vault);
                services.AddSingleton(new CounterTable(Azure.Table));
            }

            services.ConfigureHttpClientDefaults(client => client.ConfigurePrimaryHttpMessageHandler(() => OpenAi));
        });
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing && Directory.Exists(Folder))
        {
            Directory.Delete(Folder, recursive: true);
        }
    }
}

internal sealed class RemoteAddressFilter(AgentsApp agents) : IStartupFilter
{
    public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
    {
        app.Use((context, following) =>
        {
            context.Connection.RemoteIpAddress = agents.RemoteAddress;
            return following(context);
        });
        next(app);
    };
}

internal sealed class TestClock : TimeProvider
{
    public DateTimeOffset Now { get; set; } = new(2026, 12, 31, 14, 30, 0, TimeSpan.Zero);

    public override DateTimeOffset GetUtcNow() => Now;
}
