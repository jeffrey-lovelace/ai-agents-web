using System.Net;
using AiAgentsWeb.Agents.TestPage;

namespace AiAgentsWeb.Agents.Tests;

public sealed class TestPageTests : IDisposable
{
    private readonly AgentsApp _app = new();
    private readonly TestAgent _agent = new("Taller <b>Uno</b>", "La revisión cuesta 15 USD.");

    public TestPageTests() => _app.With(_agent);

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private Uri Page => new(TestPageEndpoints.PathOf(_agent.Id), UriKind.Relative);

    public void Dispose() => _app.Dispose();

    [Fact]
    public async Task Without_the_password_only_the_password_form_is_shown()
    {
        using var client = _app.CreateClient();

        var page = await client.GetStringAsync(Page, CancellationToken);

        Assert.Contains("type=\"password\"", page, StringComparison.Ordinal);
        Assert.DoesNotContain("Taller", page, StringComparison.Ordinal);
        Assert.DoesNotContain("Lina", page, StringComparison.Ordinal);
    }

    [Fact]
    public async Task With_the_password_the_page_says_it_is_automatic_and_names_the_provider()
    {
        using var client = await _app.OpenAsync(_agent);

        var page = WebUtility.HtmlDecode(await client.GetStringAsync(Page, CancellationToken));

        Assert.Contains("Soy un asistente automático", page, StringComparison.Ordinal);
        Assert.Contains("OpenAI", page, StringComparison.Ordinal);
        Assert.Contains("No escribas datos personales", page, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Text_of_the_configuration_is_encoded()
    {
        using var client = await _app.OpenAsync(_agent);

        var page = await client.GetStringAsync(Page, CancellationToken);

        Assert.Contains("Taller &lt;b&gt;Uno", page, StringComparison.Ordinal);
        Assert.DoesNotContain("<b>", page, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Repeated_attempts_are_slowed_even_with_the_right_password()
    {
        using var client = _app.CreateClient();
        for (var attempt = 1; attempt <= PasswordAttempts.Limit; attempt++)
        {
            using var wrong = await AgentsApp.EnterAsync(client, _agent, "wrong");
            Assert.Equal(HttpStatusCode.Forbidden, wrong.StatusCode);
        }

        using var response = await AgentsApp.EnterAsync(client, _agent, _agent.Password);

        Assert.Equal(HttpStatusCode.TooManyRequests, response.StatusCode);
        var page = WebUtility.HtmlDecode(await response.Content.ReadAsStringAsync(CancellationToken));
        Assert.Contains("tampoco la correcta. Tiempo de espera: 5 min.", page, StringComparison.Ordinal);
        Assert.InRange(response.Headers.RetryAfter!.Delta!.Value, TimeSpan.FromMinutes(4), PasswordAttempts.Window);
        Assert.DoesNotContain("Taller", page, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Privacy_text_is_linked_before_the_first_message()
    {
        _app.Setting("Agents:PrivacyUrls:es", "https://example.com/privacidad");
        using var client = await _app.OpenAsync(_agent);

        var page = await client.GetStringAsync(Page, CancellationToken);

        Assert.Contains("href=\"https://example.com/privacidad\"", page, StringComparison.Ordinal);
        Assert.True(page.IndexOf("example.com/privacidad", StringComparison.Ordinal) < page.IndexOf("id=\"message\"", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Page_says_when_the_privacy_text_is_not_published()
    {
        using var client = await _app.OpenAsync(_agent);

        var page = WebUtility.HtmlDecode(await client.GetStringAsync(Page, CancellationToken));

        Assert.Contains("El texto de privacidad todavía no está publicado.", page, StringComparison.Ordinal);
        Assert.DoesNotContain("<a ", page, StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("10.1.2.3", "198.51.100.7", HttpStatusCode.NoContent)]
    [InlineData("::ffff:10.1.2.3", "198.51.100.7:51000", HttpStatusCode.NoContent)]
    [InlineData("10.1.2.3", "10.0.0.1, 198.51.100.7", HttpStatusCode.NoContent)]
    [InlineData("10.1.2.3", "198.51.100.7, 10.0.0.1", HttpStatusCode.ServiceUnavailable)]
    [InlineData("10.1.2.3", null, HttpStatusCode.ServiceUnavailable)]
    [InlineData("127.0.0.1", null, HttpStatusCode.ServiceUnavailable)]
    public async Task Deployment_can_tell_a_visitor_from_the_proxy_without_an_address(string remote, string? forwarded, HttpStatusCode expected)
    {
        _app.Setting("Agents:TrustedProxies:0", "10.0.0.0/8").RemoteAddress = IPAddress.Parse(remote);
        using var client = _app.CreateClient();
        client.DefaultRequestHeaders.Add("X-Forwarded-For", forwarded is null ? [] : [forwarded]);

        using var response = await client.GetAsync(new Uri(VisitorAddressCheck.Path, UriKind.Relative), CancellationToken);

        Assert.Equal(expected, response.StatusCode);
        var answer = response.Headers + await response.Content.ReadAsStringAsync(CancellationToken);
        Assert.DoesNotContain("198.51.100.7", answer, StringComparison.Ordinal);
        Assert.DoesNotContain("10.", answer, StringComparison.Ordinal);
    }

    [Theory]
    [InlineData("http://localhost", false)]
    [InlineData("https://localhost", true)]
    [InlineData("http://agents.example.com", true)]
    public async Task Cookie_is_secure_except_on_plain_localhost(string origin, bool isSecure)
    {
        _app.Setting("AllowedHosts", "*");
        using var client = _app.CreateClient(new() { BaseAddress = new Uri(origin), HandleCookies = false, AllowAutoRedirect = false });

        using var response = await AgentsApp.EnterAsync(client, _agent, _agent.Password);

        var cookie = Assert.Single(response.Headers.GetValues("Set-Cookie"));
        Assert.Equal(isSecure, cookie.Contains("; secure", StringComparison.Ordinal));
    }

    [Theory]
    [InlineData("10.0.0.0/8", "10.1.2.3", HttpStatusCode.Forbidden)]
    [InlineData("10.0.0.0/8", "203.0.113.9", HttpStatusCode.TooManyRequests)]
    [InlineData(null, "127.0.0.1", HttpStatusCode.TooManyRequests)]
    public async Task Forwarded_address_counts_only_from_the_configured_proxy(string? proxies, string remote, HttpStatusCode afterLimit)
    {
        if (proxies is not null)
        {
            _app.Setting("Agents:TrustedProxies:0", proxies);
        }

        _app.RemoteAddress = IPAddress.Parse(remote);
        using var client = _app.CreateClient();

        var last = HttpStatusCode.OK;
        for (var attempt = 0; attempt <= PasswordAttempts.Limit; attempt++)
        {
            client.DefaultRequestHeaders.Remove("X-Forwarded-For");
            client.DefaultRequestHeaders.Add("X-Forwarded-For", $"198.51.100.{attempt}");
            using var response = await AgentsApp.EnterAsync(client, _agent, "wrong");
            last = response.StatusCode;
        }

        Assert.Equal(afterLimit, last);
    }

    [Theory]
    [InlineData("")]
    [InlineData("/messages")]
    [InlineData("/nothing")]
    public async Task Every_response_is_private_and_runs_only_our_own_files(string path)
    {
        using var client = _app.CreateClient();

        using var response = await client.GetAsync(new Uri(Page + path, UriKind.Relative), CancellationToken);

        Assert.Equal("noindex, nofollow", Assert.Single(response.Headers.GetValues("X-Robots-Tag")));
        var policy = Assert.Single(response.Headers.GetValues("Content-Security-Policy"));
        Assert.Contains("default-src 'none'", policy, StringComparison.Ordinal);
        Assert.DoesNotContain("unsafe", policy, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Script_shows_messages_only_as_text()
    {
        using var client = _app.CreateClient();

        var script = await client.GetStringAsync(new Uri("/test-page.js", UriKind.Relative), CancellationToken);

        Assert.Contains("textContent", script, StringComparison.Ordinal);
        Assert.DoesNotContain("innerHTML", script, StringComparison.Ordinal);
        Assert.DoesNotContain("insertAdjacentHTML", script, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Session_ends_after_eight_hours()
    {
        using var client = await _app.OpenAsync(_agent);

        _app.Clock.Now += TimeSpan.FromHours(8);
        using var response = await AgentsApp.SendAsync(client, _agent, AgentsApp.Next(null, "Hola"));

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.Empty(_app.OpenAi.Calls);
    }

    [Fact]
    public async Task Unknown_agent_is_not_found()
    {
        using var client = _app.CreateClient();

        using var response = await AgentsApp.EnterAsync(client, new TestAgent("Otro", "x"), "any");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
