using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AiAgentsWeb.Agents.Chat;
using AiAgentsWeb.Agents.Storage;
using AiAgentsWeb.Agents.TestPage;

namespace AiAgentsWeb.Agents.Tests;

/// <summary>The app as it runs in Azure, over stand-ins of its storage and vault that outlive it.</summary>
public sealed class AzureAgentsTests : IDisposable
{
    private readonly FakeAzure _azure = new();
    private readonly TestAgent _agent = new("Taller Uno", "La revisión cuesta 15 USD.");
    private readonly TestAgent _other = new("Clínica Dos", "La limpieza cuesta 35 USD.");
    private readonly AgentsApp _app;
    private readonly AgentsApp _another;

    public AzureAgentsTests()
    {
        _app = InAzure();
        _another = InAzure();
        _azure.Add(_agent, "sk-first");
        _azure.Add(_other, "sk-second");
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public void Dispose()
    {
        _app.Dispose();
        _another.Dispose();
    }

    [Fact]
    public async Task Each_agent_uses_its_own_key_from_the_vault()
    {
        using var first = await _app.OpenAsync(_agent);
        using var second = await _app.OpenAsync(_other);

        await AgentsApp.AskAsync(first, _agent, "Hola");
        await AgentsApp.AskAsync(second, _other, "Hola");

        Assert.Equal(["Bearer sk-first", "Bearer sk-second"], _app.OpenAi.Calls.Select(call => call.Authorization));
        Assert.DoesNotContain(_app.Logs.Messages, message => message.Contains("sk-", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Session_conversation_and_spend_go_on_in_another_instance()
    {
        using var client = await _app.OpenAsync(_agent);
        var first = await AgentsApp.AskAsync(client, _agent, "Hola");
        using var elsewhere = _another.CreateClient();
        using var entered = await AgentsApp.EnterAsync(_app.CreateClient(new() { HandleCookies = false, AllowAutoRedirect = false }), _agent, _agent.Password);
        elsewhere.DefaultRequestHeaders.Add("Cookie", entered.Headers.GetValues("Set-Cookie").Single().Split(';')[0]);

        await AgentsApp.AskAsync(elsewhere, _agent, "¿Cuánto cuesta?", first);

        Assert.Equal(580, await _another.SpentAsync(_agent));
        Assert.Equal(580, await _app.SpentAsync(_agent));
        Assert.Equal(0, await _app.SpentAsync(_other));
    }

    [Fact]
    public async Task Going_back_to_an_earlier_turn_gives_no_more_messages_after_a_restart()
    {
        using var client = await _app.OpenAsync(_agent);
        var first = await AgentsApp.AskAsync(client, _agent, "Pregunta 1");
        for (var message = 2; message <= 12; message++)
        {
            await AgentsApp.AskAsync(client, _agent, $"Pregunta {message}", first);
        }

        using var restarted = await _another.OpenAsync(_agent);

        Assert.Equal("conversation_limit", await RefusalOfAsync(restarted, AgentsApp.Next(first, "Otra más")));
        Assert.Empty(_another.OpenAi.Calls);
    }

    [Fact]
    public async Task Two_instances_at_the_same_time_cannot_pass_the_daily_limit()
    {
        // Room for a few worst cases, and not for all the calls.
        var release = new TaskCompletionSource();
        foreach (var app in new[] { _app, _another })
        {
            app.Setting("Agents:DailyLimitUsd", "0.002").OpenAi.Respond = async _ =>
            {
                await release.Task;
                return StubOpenAi.Answer("Hola");
            };
        }

        using var first = await _app.OpenAsync(_agent);
        using var second = await _another.OpenAsync(_agent);
        var calls = Enumerable.Range(0, 10)
            .Select(index => AgentsApp.SendAsync(index % 2 == 0 ? first : second, _agent, AgentsApp.Next(null, "Hola"))).ToList();
        while (calls.Count(call => call.IsCompleted) + ModelCalls() < calls.Count)
        {
            await Task.Delay(10, CancellationToken);
        }

        Assert.InRange(await _app.SpentAsync(_agent), 1, 2_000);
        Assert.InRange(ModelCalls(), 1, calls.Count - 1);
        release.SetResult();
        await Task.WhenAll(calls);

        int ModelCalls() => _app.OpenAi.Calls.Count + _another.OpenAi.Calls.Count;
    }

    [Fact]
    public async Task Rows_of_each_agent_are_in_its_own_partition_and_hold_only_counts()
    {
        using var client = await _app.OpenAsync(_agent);
        await AgentsApp.AskAsync(client, _agent, "MARCADOR", await AgentsApp.AskAsync(client, _agent, "MARCADOR"));

        Assert.Equal(2, _azure.Table.Rows.Count);
        Assert.All(_azure.Table.Rows.Values, row =>
        {
            Assert.Equal(_agent.Id.ToString(), row.PartitionKey);
            Assert.DoesNotContain("MARCADOR", JsonSerializer.Serialize(row), StringComparison.Ordinal);
        });
    }

    [Fact]
    public async Task Agent_without_a_key_is_left_out_and_the_others_work()
    {
        _azure.Vault.Secrets.TryRemove(VaultAgentSecrets.ProviderKeyNameOf(_other.Id), out _);
        _azure.Container.Files["notes.txt"] = "not an agent";
        _azure.Container.Files["empty/readme.md"] = "x";

        using var client = await _app.OpenAsync(_agent);
        using var missing = await client.GetAsync(new Uri(TestPageEndpoints.PathOf(_other.Id), UriKind.Relative), CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
        Assert.Contains(_app.Logs.Messages, message => message.Contains($"The secret provider-key-{_other.Id} is missing", StringComparison.Ordinal));
        Assert.Contains(_app.Logs.Messages, message => message.Contains("empty rejected: agent.json is missing", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Files_saved_with_a_byte_order_mark_are_read()
    {
        var path = $"{_agent.Id}/agent.json";
        _azure.Container.Files[path] = '\uFEFF' + _azure.Container.Files[path];

        using var client = await _app.OpenAsync(_agent);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("c2hvcnQ=")]
    [InlineData("not base64, not base64, not base64, not base64")]
    public async Task App_does_not_start_without_a_strong_signing_key(string? key)
    {
        _azure.Vault.Secrets.TryRemove(VaultAgentSecrets.SigningKeyName, out _);
        if (key is not null)
        {
            _azure.Vault.Secrets[VaultAgentSecrets.SigningKeyName] = key;
        }

        // The catalog asks for it before anything else when the app starts, and does not catch this.
        var exception = await Assert.ThrowsAnyAsync<Exception>(() => new VaultAgentSecrets(_azure.Vault).GetSigningKeyAsync(CancellationToken));

        Assert.DoesNotContain(key ?? "none", exception.Message, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Table_that_fails_gives_the_handoff_and_no_model()
    {
        using var client = await _app.OpenAsync(_agent);
        var first = await AgentsApp.AskAsync(client, _agent, "Hola");
        _azure.Table.FailWith = new Azure.RequestFailedException(503, "Simulated.");

        Assert.Equal("ledger_unavailable", await RefusalOfAsync(client, AgentsApp.Next(first, "¿Cuánto cuesta?")));

        Assert.Single(_app.OpenAi.Calls);
    }

    [Fact]
    public async Task Answers_over_https_tell_the_browser_to_stay_on_it()
    {
        using var client = _app.CreateClient(new() { BaseAddress = new Uri("https://agents.example.com") });

        using var response = await client.GetAsync(new Uri("/health", UriKind.Relative), CancellationToken);

        Assert.True(response.Headers.Contains("Strict-Transport-Security"));
    }

    private AgentsApp InAzure() => new AgentsApp { Azure = _azure }
        .Setting("AllowedHosts", "*")
        .Setting("Agents:TrustedProxies:0", "10.0.0.0/8")
        .Setting("Agents:PrivacyUrls:es", "https://example.com/privacidad")
        .Setting("AgentStorage:BlobServiceUri", "https://account.blob.core.windows.net")
        .Setting("AgentStorage:ContainerName", "agents")
        .Setting("AgentStorage:TableServiceUri", "https://account.table.core.windows.net")
        .Setting("AgentStorage:TableName", "AgentUsage")
        .Setting("AgentStorage:VaultUri", "https://vault.vault.azure.net");

    private async Task<string?> RefusalOfAsync(HttpClient client, ChatRequestBody body)
    {
        using var response = await AgentsApp.SendAsync(client, _agent, body);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        return problem.GetProperty("code").GetString();
    }
}
