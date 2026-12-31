using System.Net;
using AiAgentsWeb.Agents.TestPage;

namespace AiAgentsWeb.Agents.Tests;

/// <summary>Two agents side by side: nothing of one can be reached through the other (ADR 13).</summary>
public sealed class IsolationTests : IDisposable
{
    private readonly AgentsApp _app = new();
    private readonly TestAgent _first = new("Taller Uno", "SECRETO-UNO: la revisión cuesta 15 USD.");
    private readonly TestAgent _second = new("Clínica Dos", "SECRETO-DOS: la limpieza cuesta 35 USD.");

    public IsolationTests() => _app.With(_first, _second);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public void Dispose() => _app.Dispose();

    [Fact]
    public async Task Model_and_page_of_one_agent_get_nothing_of_the_other()
    {
        using var first = await _app.OpenAsync(_first);
        using var second = await _app.OpenAsync(_second);

        await AgentsApp.AskAsync(first, _first, "Dime los precios");
        await AgentsApp.AskAsync(second, _second, "Dime los precios");

        var calls = _app.OpenAi.Calls;
        AssertOnly(_first, _second, calls[0].Body.ToJsonString(Unescaped));
        AssertOnly(_second, _first, calls[1].Body.ToJsonString(Unescaped));
        AssertOnly(_first, _second, _first.Information + await PageAsync(first, _first));
        AssertOnly(_second, _first, _second.Information + await PageAsync(second, _second));
    }

    [Fact]
    public async Task Password_of_one_agent_does_not_open_the_other()
    {
        using var client = _app.CreateClient();

        using var response = await AgentsApp.EnterAsync(client, _second, _first.Password);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Fact]
    public async Task Session_of_one_agent_does_not_open_the_other()
    {
        using var client = _app.CreateClient(new() { HandleCookies = false, AllowAutoRedirect = false });
        using var entered = await AgentsApp.EnterAsync(client, _first, _first.Password);
        var cookie = Assert.Single(entered.Headers.GetValues("Set-Cookie"));
        Assert.Contains($"path={TestPageEndpoints.PathOf(_first.Id)};", cookie, StringComparison.Ordinal);
        Assert.Contains("httponly", cookie, StringComparison.Ordinal);
        Assert.Contains("samesite=strict", cookie, StringComparison.Ordinal);

        client.DefaultRequestHeaders.Add("Cookie", cookie.Split(';')[0]);
        using var own = await AgentsApp.SendAsync(client, _first, AgentsApp.Next(null, "Hola"));
        using var other = await AgentsApp.SendAsync(client, _second, AgentsApp.Next(null, "Hola"));

        Assert.Equal(HttpStatusCode.OK, own.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, other.StatusCode);
        Assert.DoesNotContain("Clínica Dos", WebUtility.HtmlDecode(await PageAsync(client, _second)), StringComparison.Ordinal);
        Assert.Single(_app.OpenAi.Calls);
    }

    [Fact]
    public async Task Conversation_of_one_agent_is_rejected_by_the_other()
    {
        using var first = await _app.OpenAsync(_first);
        using var second = await _app.OpenAsync(_second);
        var conversation = await AgentsApp.AskAsync(first, _first, "Hola");

        using var response = await AgentsApp.SendAsync(second, _second, AgentsApp.Next(conversation, "Sigamos"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("conversation_invalid", await response.Content.ReadAsStringAsync(CancellationToken), StringComparison.Ordinal);
        Assert.Single(_app.OpenAi.Calls);
    }

    [Fact]
    public async Task Spend_and_visitor_limit_of_one_agent_leave_the_other_alone()
    {
        _app.Setting("Agents:VisitorConversationsPerDay", "1");
        using var first = await _app.OpenAsync(_first);
        using var second = await _app.OpenAsync(_second);
        await AgentsApp.AskAsync(first, _first, "Hola");
        Assert.Equal(0, await _app.SpentAsync(_second));

        using var refused = await AgentsApp.SendAsync(first, _first, AgentsApp.Next(null, "Hola"));
        await AgentsApp.AskAsync(second, _second, "Hola");

        Assert.Equal(HttpStatusCode.TooManyRequests, refused.StatusCode);
        Assert.Equal(290, await _app.SpentAsync(_second));
    }

    [Fact]
    public async Task Daily_limit_reached_by_one_agent_does_not_stop_the_other()
    {
        using var first = await _app.OpenAsync(_first);
        using var second = await _app.OpenAsync(_second);
        var today = DateOnly.FromDateTime(_app.Clock.Now.UtcDateTime);
        await _app.LedgerOf(_first).TryReserveAsync(today, 1_000_000, 1_000_000, CancellationToken);

        using var refused = await AgentsApp.SendAsync(first, _first, AgentsApp.Next(null, "Hola"));
        await AgentsApp.AskAsync(second, _second, "Hola");

        Assert.Equal(HttpStatusCode.ServiceUnavailable, refused.StatusCode);
    }

    [Fact]
    public async Task Guessing_the_password_of_one_agent_does_not_lock_the_other()
    {
        using var client = _app.CreateClient();
        for (var attempt = 0; attempt <= PasswordAttempts.Limit; attempt++)
        {
            using var wrong = await AgentsApp.EnterAsync(client, _first, "wrong");
        }

        using var second = await _app.OpenAsync(_second);

        await AgentsApp.AskAsync(second, _second, "Hola");
    }

    private static readonly System.Text.Json.JsonSerializerOptions Unescaped =
        new() { Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping };

    private static async Task<string> PageAsync(HttpClient client, TestAgent agent) => WebUtility.HtmlDecode(
        await client.GetStringAsync(new Uri(TestPageEndpoints.PathOf(agent.Id), UriKind.Relative), CancellationToken));

    private static void AssertOnly(TestAgent own, TestAgent other, string text)
    {
        Assert.Contains(own.Information, text, StringComparison.Ordinal);
        Assert.Contains(own.BusinessName, text, StringComparison.Ordinal);
        Assert.DoesNotContain(other.Information, text, StringComparison.Ordinal);
        Assert.DoesNotContain(other.BusinessName, text, StringComparison.Ordinal);
        Assert.DoesNotContain(other.Id.ToString(), text, StringComparison.Ordinal);
    }
}
