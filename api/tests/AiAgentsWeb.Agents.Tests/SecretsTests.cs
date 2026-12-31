using System.Net;
using System.Text.Json;

namespace AiAgentsWeb.Agents.Tests;

/// <summary>Plants a key, a password and a message, and looks for them where they must not be.</summary>
public sealed class SecretsTests : IDisposable
{
    private const string Message = "Me llamo MARCADOR-VISITANTE";

    private readonly AgentsApp _app = new();
    private readonly TestAgent _agent = new("Taller Uno", "La revisión cuesta 15 USD.");

    public SecretsTests() => _app.With(_agent);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public void Dispose() => _app.Dispose();

    [Theory]
    [InlineData(HttpStatusCode.OK)]
    [InlineData(HttpStatusCode.Unauthorized)]
    [InlineData(HttpStatusCode.BadRequest)]
    [InlineData(HttpStatusCode.InternalServerError)]
    public async Task Key_password_and_message_reach_no_response_or_log(HttpStatusCode providerStatus)
    {
        // The provider quotes what it got, as its errors can.
        var quote = JsonSerializer.Serialize(new { error = new { message = $"{AgentsApp.ProviderKey} {Message}", code = "x" } });
        _app.OpenAi.Respond = _ => Task.FromResult(StubOpenAi.Json(providerStatus, quote));

        using var client = await _app.OpenAsync(_agent);
        using var wrong = await AgentsApp.EnterAsync(client, _agent, _agent.Password + "x");
        using var response = await AgentsApp.SendAsync(client, _agent, AgentsApp.Next(null, Message));

        Assert.Equal($"Bearer {AgentsApp.ProviderKey}", Assert.Single(_app.OpenAi.Calls).Authorization);
        AssertClean(await wrong.Content.ReadAsStringAsync(CancellationToken));
        AssertClean(await response.Content.ReadAsStringAsync(CancellationToken));
        AssertClean(string.Join('\n', _app.Logs.Messages));
    }

    [Fact]
    public async Task Broken_connection_does_not_show_the_exception_text()
    {
        _app.OpenAi.Respond = _ => throw new HttpRequestException($"{AgentsApp.ProviderKey} {Message}");
        using var client = await _app.OpenAsync(_agent);

        using var response = await AgentsApp.SendAsync(client, _agent, AgentsApp.Next(null, Message));

        Assert.Equal(HttpStatusCode.BadGateway, response.StatusCode);
        AssertClean(await response.Content.ReadAsStringAsync(CancellationToken));
        AssertClean(string.Join('\n', _app.Logs.Messages));
    }

    [Fact]
    public async Task Rejected_message_is_not_repeated()
    {
        using var client = await _app.OpenAsync(_agent);

        using var response = await AgentsApp.SendAsync(
            client, _agent, AgentsApp.Next(null, Message + new string('a', 500)));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        AssertClean(await response.Content.ReadAsStringAsync(CancellationToken));
        AssertClean(string.Join('\n', _app.Logs.Messages));
    }

    private void AssertClean(string text)
    {
        Assert.DoesNotContain(AgentsApp.ProviderKey, text, StringComparison.Ordinal);
        Assert.DoesNotContain(_agent.Password, text, StringComparison.Ordinal);
        Assert.DoesNotContain("MARCADOR-VISITANTE", text, StringComparison.Ordinal);
    }
}
