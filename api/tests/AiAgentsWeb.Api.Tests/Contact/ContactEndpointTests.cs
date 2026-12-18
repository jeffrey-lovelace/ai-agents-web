using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AiAgentsWeb.Api.Contact;
using AiAgentsWeb.Api.Contact.Storage;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;

namespace AiAgentsWeb.Api.Tests.Contact;

public sealed class ContactEndpointTests : IDisposable
{
    private const string Endpoint = "/api/contact";

    // One host per test, so the rate limiter starts empty each time.
    private readonly WebApplicationFactory<Program> _factory = new();

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private InMemoryContactSubmissionStore Store =>
        Assert.IsType<InMemoryContactSubmissionStore>(_factory.Services.GetRequiredService<IContactSubmissionStore>());

    public void Dispose() => _factory.Dispose();

    [Fact]
    public async Task Valid_request_is_accepted_and_saved()
    {
        using var response = await PostAsync(ContactRequests.Valid());

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        var submission = Assert.Single(Store.Submissions);
        Assert.Equal("ana@example.com", submission.Email);
        Assert.Equal(ContactReason.BeforeBuying, submission.Reason);
    }

    [Theory]
    [InlineData("es")]
    [InlineData("en")]
    [InlineData("pt")]
    public async Task Request_in_each_language_is_saved_with_it(string language)
    {
        using var response = await PostAsync(ContactRequests.Valid() with { Language = language });

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Equal(language, Assert.Single(Store.Submissions).Language);
    }

    [Fact]
    public async Task Request_without_a_language_from_an_older_page_is_saved_as_unknown()
    {
        using var response = await PostAsync(ContactRequests.Valid() with { Language = null });

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Null(Assert.Single(Store.Submissions).Language);
    }

    [Fact]
    public async Task Unknown_language_is_explained()
    {
        using var response = await PostAsync(ContactRequests.Valid() with { Language = "fr" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var messages = problem.GetProperty("errors").EnumerateObject()
            .Single(error => error.Name.Equals("Language", StringComparison.OrdinalIgnoreCase))
            .Value.EnumerateArray().Select(message => message.GetString());
        Assert.Equal(["Language must be es, en or pt."], messages);
    }

    public static TheoryData<string, ContactRequest> InvalidRequests()
    {
        var valid = ContactRequests.Valid();
        return new TheoryData<string, ContactRequest>
        {
            { "Name", valid with { Name = "   " } },
            { "Name", valid with { Name = new string('a', 101) } },
            { "Email", valid with { Email = "not-an-email" } },
            { "Reason", valid with { Reason = null } },
            { "Reason", valid with { Reason = (ContactReason)99 } },
            { "Message", valid with { Message = "short" } },
            { "Language", valid with { Language = "" } },
            { "Language", valid with { Language = "fr" } },
            { "Language", valid with { Language = "EN" } },
            { "Language", valid with { Language = "pt-BR" } },
        };
    }

    [Theory]
    [MemberData(nameof(InvalidRequests), DisableDiscoveryEnumeration = true)]
    public async Task Invalid_request_names_the_field_and_is_not_saved(string field, ContactRequest request)
    {
        using var response = await PostAsync(request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var fields = problem.GetProperty("errors").EnumerateObject().Select(error => error.Name);
        Assert.Contains(field, fields, StringComparer.OrdinalIgnoreCase);
        Assert.Empty(Store.Submissions);
    }

    [Theory]
    [InlineData("\"reason\":\"Other\",")]
    [InlineData("\"preferredTime\":\"Any\",\"phone\":null,")]
    public async Task Json_without_a_known_reason_is_rejected_and_not_saved(string reason)
    {
        using var client = _factory.CreateClient();
        var json = $$"""
            {
              {{reason}}
              "name": "Ana Rojas",
              "email": "ana@example.com",
              "message": "I would like to automate our appointments.",
              "language": "es",
              "elapsedMilliseconds": 15000
            }
            """;
        using var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");

        using var response = await client.PostAsync(new Uri(Endpoint, UriKind.Relative), content, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(Store.Submissions);
    }

    [Fact]
    public async Task Malformed_json_is_rejected()
    {
        using var client = _factory.CreateClient();
        using var content = new StringContent("{", System.Text.Encoding.UTF8, "application/json");

        using var response = await client.PostAsync(new Uri(Endpoint, UriKind.Relative), content, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Spam_gets_the_same_response_but_is_not_saved()
    {
        using var response = await PostAsync(ContactRequests.Valid() with { Website = "https://spam.example" });

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Empty(Store.Submissions);
    }

    [Fact]
    public async Task Requests_over_the_limit_are_rejected()
    {
        for (var attempt = 0; attempt < 5; attempt++)
        {
            using var accepted = await PostAsync(ContactRequests.Valid());
            Assert.Equal(HttpStatusCode.Accepted, accepted.StatusCode);
        }

        using var rejected = await PostAsync(ContactRequests.Valid());

        Assert.Equal(HttpStatusCode.TooManyRequests, rejected.StatusCode);
    }

    [Theory]
    [InlineData("http://localhost:4200", true)]
    [InlineData("https://evil.example", false)]
    public async Task Cors_allows_only_configured_origins(string origin, bool allowed)
    {
        using var client = _factory.CreateClient();
        using var preflight = new HttpRequestMessage(HttpMethod.Options, Endpoint);
        preflight.Headers.Add("Origin", origin);
        preflight.Headers.Add("Access-Control-Request-Method", "POST");
        preflight.Headers.Add("Access-Control-Request-Headers", "content-type");

        using var response = await client.SendAsync(preflight, CancellationToken);

        Assert.Equal(allowed, response.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public async Task Health_endpoint_responds()
    {
        using var client = _factory.CreateClient();

        using var response = await client.GetAsync(new Uri("/health", UriKind.Relative), CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public void Production_without_storage_fails_at_startup()
    {
        using var production = _factory.WithWebHostBuilder(host => host.UseEnvironment("Production"));

        var exception = Assert.Throws<InvalidOperationException>(() => production.Services);

        Assert.Contains("ContactStorage:TableServiceUri", exception.Message, StringComparison.Ordinal);
    }

    private async Task<HttpResponseMessage> PostAsync(ContactRequest request)
    {
        using var client = _factory.CreateClient();
        return await client.PostAsJsonAsync(Endpoint, request, CancellationToken);
    }
}
