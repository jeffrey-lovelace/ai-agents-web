using System.Net;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Configuration;
using AiAgentsWeb.Agents.Models;
using AiAgentsWeb.Agents.TestPage;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.Hosting.Internal;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;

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
        var command = new NewAgentCommand(Options.Create(new AgentsOptions { Folder = _app.Folder }));

        Assert.Equal(0, command.Run("example", output));
        Assert.Equal(1, command.Run("example", output));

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
    public void App_does_not_start_outside_development() =>
        Assert.Contains("only in Development", StartFailure("Production", ("Agents:TrustedProxies:0", "10.0.0.0/8")), StringComparison.Ordinal);

    [Fact]
    public void App_outside_development_needs_its_proxy() =>
        Assert.Contains("Agents:TrustedProxies is required", StartFailure("Production"), StringComparison.Ordinal);

    [Fact]
    public void Switch_that_trusts_any_proxy_is_refused() =>
        Assert.Contains("Agents:TrustedProxies instead", StartFailure("Development", ("ForwardedHeaders_Enabled", "true")), StringComparison.Ordinal);

    [Theory]
    [InlineData("Production", null, false)]
    [InlineData("Production", "https://example.com/privacidad", true)]
    [InlineData("Development", null, true)]
    public async Task Agent_needs_the_privacy_text_outside_development(string environment, string? privacyUrl, bool isServed)
    {
        _app.With(_valid);
        var options = Options.Create(new AgentsOptions
        {
            Folder = _app.Folder,
            PrivacyUrls = privacyUrl is null ? [] : new Dictionary<string, Uri> { ["es"] = new(privacyUrl) },
        });
        using var catalog = new AgentCatalog(
            new FolderAgentSource(options),
            options,
            Options.Create(new OpenAiOptions()),
            new HostingEnvironment { EnvironmentName = environment },
            NullLogger<AgentCatalog>.Instance);

        await catalog.StartAsync(CancellationToken);

        Assert.Equal(isServed, catalog.Find(_valid.Id) is not null);
    }

    [Theory]
    [InlineData(null)]
    [InlineData("..")]
    [InlineData(".")]
    [InlineData("../outside")]
    [InlineData("a/b")]
    [InlineData("a\\b")]
    [InlineData("/tmp/a")]
    [InlineData("--Agents:Folder=x")]
    public void New_agent_needs_a_plain_name(string? name)
    {
        using var output = new StringWriter();

        Assert.Equal(1, new NewAgentCommand(Options.Create(new AgentsOptions { Folder = _app.Folder })).Run(name, output));

        Assert.StartsWith("Usage", output.ToString(), StringComparison.Ordinal);
        Assert.Empty(Directory.EnumerateFileSystemEntries(_app.Folder));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void New_agent_is_never_made_inside_a_repository(bool isWorktree)
    {
        var git = Path.Combine(_app.Folder, ".git");
        if (isWorktree)
        {
            File.WriteAllText(git, "gitdir: elsewhere");
        }
        else
        {
            Directory.CreateDirectory(git);
        }

        var inside = Path.Combine(_app.Folder, "deep", "agents");
        using var output = new StringWriter();

        Assert.Equal(1, new NewAgentCommand(Options.Create(new AgentsOptions { Folder = inside })).Run("example", output));

        Assert.Contains("inside a Git repository", output.ToString(), StringComparison.Ordinal);
        Assert.False(Directory.Exists(inside));
    }

    private string StartFailure(string environment, params (string Name, string Value)[] settings)
    {
        using var app = _app.WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment(environment);
            foreach (var (name, value) in settings)
            {
                builder.UseSetting(name, value);
            }
        });
        return Assert.Throws<InvalidOperationException>(() => app.CreateClient()).Message;
    }

    private static async Task<HttpStatusCode> StatusOfAsync(HttpClient client, TestAgent agent)
    {
        using var response = await client.GetAsync(new Uri(TestPageEndpoints.PathOf(agent.Id), UriKind.Relative), CancellationToken);
        return response.StatusCode;
    }
}
