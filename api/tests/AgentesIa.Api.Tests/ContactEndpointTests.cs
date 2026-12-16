using System.Net;
using System.Net.Http.Json;
using AgentesIa.Api.Contact;

namespace AgentesIa.Api.Tests;

public sealed class ContactEndpointTests
{
    private static ContactRequest ValidRequest() => new()
    {
        Name = "Ana Pérez",
        Email = "ana@example.com",
        Company = "Comercio Ejemplo",
        Phone = "+591 700 00000",
        Message = "Quiero automatizar la agenda de turnos.",
        Website = "",
        ElapsedMs = 8000,
    };

    private static CancellationToken Ct => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Valid_request_is_accepted_and_saved()
    {
        await using var factory = new ApiFactory();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/contact", ValidRequest(), Ct);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<ContactResponse>(Ct);
        var lead = Assert.Single(factory.Store.Leads);
        Assert.Equal(lead.Id, body!.Id);
        Assert.Equal("ana@example.com", lead.Email);
    }

    [Theory]
    [InlineData("", "ana@example.com", "Mensaje suficientemente largo")]
    [InlineData("Ana", "no-es-un-correo", "Mensaje suficientemente largo")]
    [InlineData("Ana", "ana@example.com", "corto")]
    public async Task Invalid_request_returns_validation_problem(string name, string email, string message)
    {
        await using var factory = new ApiFactory();
        var client = factory.CreateClient();
        var request = ValidRequest() with { Name = name, Email = email, Message = message };

        var response = await client.PostAsJsonAsync("/api/contact", request, Ct);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        Assert.Empty(factory.Store.Leads);
    }

    [Fact]
    public async Task Message_too_long_is_rejected()
    {
        await using var factory = new ApiFactory();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/contact", ValidRequest() with { Message = new string('a', 2001) }, Ct);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Honeypot_filled_is_silently_discarded()
    {
        await using var factory = new ApiFactory();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/contact", ValidRequest() with { Website = "http://spam.example" }, Ct);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Empty(factory.Store.Leads);
    }

    [Fact]
    public async Task Submission_faster_than_a_human_is_silently_discarded()
    {
        await using var factory = new ApiFactory();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/contact", ValidRequest() with { ElapsedMs = 200 }, Ct);

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Empty(factory.Store.Leads);
    }

    [Fact]
    public async Task Too_many_requests_are_rate_limited()
    {
        await using var factory = new ApiFactory { PermitLimit = 2 };
        var client = factory.CreateClient();

        var statuses = new List<HttpStatusCode>();
        for (var i = 0; i < 3; i++)
        {
            var response = await client.PostAsJsonAsync("/api/contact", ValidRequest(), Ct);
            statuses.Add(response.StatusCode);
        }

        Assert.Equal([HttpStatusCode.Accepted, HttpStatusCode.Accepted, HttpStatusCode.TooManyRequests], statuses);
    }

    [Fact]
    public async Task Cors_allows_only_configured_origin()
    {
        await using var factory = new ApiFactory();
        var client = factory.CreateClient();

        async Task<HttpResponseMessage> Preflight(string origin)
        {
            using var request = new HttpRequestMessage(HttpMethod.Options, "/api/contact");
            request.Headers.Add("Origin", origin);
            request.Headers.Add("Access-Control-Request-Method", "POST");
            request.Headers.Add("Access-Control-Request-Headers", "content-type");
            return await client.SendAsync(request, Ct);
        }

        var allowed = await Preflight("https://web.example.com");
        var denied = await Preflight("https://evil.example.com");

        Assert.Equal("https://web.example.com", allowed.Headers.GetValues("Access-Control-Allow-Origin").Single());
        Assert.False(denied.Headers.Contains("Access-Control-Allow-Origin"));
    }

    [Fact]
    public async Task Responses_include_security_headers()
    {
        await using var factory = new ApiFactory();
        var client = factory.CreateClient();

        var response = await client.GetAsync("/health", Ct);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
        Assert.Equal("DENY", response.Headers.GetValues("X-Frame-Options").Single());
        Assert.Contains("default-src 'none'", response.Headers.GetValues("Content-Security-Policy").Single());
    }
}
