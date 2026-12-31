using System.Net;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.TestPage;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace AiAgentsWeb.Agents.Tests;

public sealed class AgentCatalogTests : IDisposable
{
    private readonly AgentsApp _app = new();
    private readonly TestAgent _valid = new("Taller Uno", "La revisión cuesta 15 USD.");

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public void Dispose() => _app.Dispose();

    [Fact]
    public async Task Invalid_agent_is_rejected_with_the_reason_and_the_others_work()
    {
        var invalid = new TestAgent("Taller Dos", "Información {{PLACEHOLDER}}");
        _app.With(invalid, _valid);
        Directory.CreateDirectory(Path.Combine(_app.Folder, "without-files"));

        using var client = await _app.OpenAsync(_valid);
        await AgentsApp.AskAsync(client, _valid, "¿Cuánto cuesta?");

        Assert.Equal(HttpStatusCode.NotFound, await StatusOfAsync(client, invalid));
        Assert.Contains(_app.Logs.Messages, message => message.Contains($"{invalid.Id} rejected: A {{{{PLACEHOLDER}}}}", StringComparison.Ordinal));
        Assert.Contains(_app.Logs.Messages, message => message.Contains("without-files rejected: agent.json is missing", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Second_agent_with_the_same_identifier_is_rejected()
    {
        _valid.WriteTo(Path.Combine(_app.Folder, "a"));
        _valid.Configuration["businessName"] = "Taller copiado";
        _valid.WriteTo(Path.Combine(_app.Folder, "b"));

        using var client = await _app.OpenAsync(_valid);
        var page = await client.GetStringAsync(new Uri(TestPageEndpoints.PathOf(_valid.Id), UriKind.Relative), CancellationToken);

        Assert.Contains("Taller Uno", page, StringComparison.Ordinal);
        Assert.Contains(_app.Logs.Messages, message => message.Contains("b rejected: Another agent", StringComparison.Ordinal));
    }

    [Fact]
    public async Task New_agent_starts_from_the_example_with_a_password_that_is_not_written()
    {
        using var output = new StringWriter();
        var command = new NewAgentCommand(Microsoft.Extensions.Options.Options.Create(
            new Configuration.AgentsOptions { Folder = _app.Folder }));

        Assert.Equal(0, command.Run("example", output));
        Assert.Equal(1, command.Run("example", output));
        Assert.Equal(1, command.Run("../outside", output));

        var lines = output.ToString().Split(Environment.NewLine);
        var path = lines[1].Split(' ')[^1];
        var password = lines[2].Split(' ')[^1];
        var written = await File.ReadAllTextAsync(
            Path.Combine(_app.Folder, "example", FolderAgentSource.ConfigurationFile), CancellationToken);
        Assert.DoesNotContain(password, written, StringComparison.Ordinal);

        using var client = _app.CreateClient();
        using var form = new FormUrlEncodedContent([new(TestPageEndpoints.PasswordField, password)]);
        using var response = await client.PostAsync(new Uri(path, UriKind.Relative), form, CancellationToken);
        Assert.Contains("negocio inventado", await response.Content.ReadAsStringAsync(CancellationToken), StringComparison.Ordinal);
    }

    [Fact]
    public void App_does_not_start_outside_development()
    {
        using var production = _app.WithWebHostBuilder(builder => builder.UseEnvironment("Production"));

        var exception = Assert.Throws<InvalidOperationException>(() => production.CreateClient());

        Assert.Contains("only in Development", exception.Message, StringComparison.Ordinal);
    }

    private static async Task<HttpStatusCode> StatusOfAsync(HttpClient client, TestAgent agent)
    {
        using var response = await client.GetAsync(new Uri(TestPageEndpoints.PathOf(agent.Id), UriKind.Relative), CancellationToken);
        return response.StatusCode;
    }
}
