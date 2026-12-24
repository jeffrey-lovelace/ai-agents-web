using System.Net;
using System.Net.Http.Json;
using System.Text;
using AiAgentsWeb.Api.Funnel;
using AiAgentsWeb.Api.Funnel.Storage;
using Azure;
using Azure.Core.Pipeline;
using Azure.Data.Tables;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace AiAgentsWeb.Api.Tests.Funnel;

public sealed class FunnelEndpointTests : IDisposable
{
    private const string Endpoint = "/api/funnel";

    private readonly WebApplicationFactory<Program> _factory = new();

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private InMemoryFunnelCounterStore Store =>
        Assert.IsType<InMemoryFunnelCounterStore>(_factory.Services.GetRequiredService<IFunnelCounterStore>());

    public void Dispose() => _factory.Dispose();

    [Fact]
    public async Task Known_event_is_counted_under_the_day_in_utc()
    {
        var request = new FunnelEventRequest { Event = "packagesViewed", Language = "pt", Source = "search" };
        var before = DateOnly.FromDateTime(DateTime.UtcNow);
        using var client = _factory.CreateClient();

        using var first = await client.PostAsJsonAsync(Endpoint, request, CancellationToken);
        using var second = await client.PostAsJsonAsync(Endpoint, request, CancellationToken);

        Assert.Equal(HttpStatusCode.NoContent, first.StatusCode);
        var counted = Assert.Single(Store.Counts);
        Assert.Equal(request, counted.Key.Counted);
        Assert.InRange(counted.Key.Day, before, DateOnly.FromDateTime(DateTime.UtcNow));
        Assert.Equal(2, counted.Value);
    }

    [Theory]
    [InlineData("""{"event":"pageViewed","language":"es","source":"direct"}""")]
    [InlineData("""{"event":"HomeViewed","language":"es","source":"direct"}""")]
    [InlineData("""{"event":"homeViewed","language":"fr","source":"direct"}""")]
    [InlineData("""{"event":"homeViewed","language":"es","source":"ana@example.com"}""")]
    [InlineData("""{"event":"homeViewed","language":"es"}""")]
    [InlineData("""{"event":"homeViewed","language":"es","source":"direct","message":"free text"}""")]
    [InlineData("""{"event":1,"language":"es","source":"direct"}""")]
    [InlineData("{")]
    public async Task Anything_outside_the_closed_lists_is_rejected_and_not_counted(string json)
    {
        using var client = _factory.CreateClient();
        using var content = new StringContent(json, Encoding.UTF8, "application/json");

        using var response = await client.PostAsync(new Uri(Endpoint, UriKind.Relative), content, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Empty(Store.Counts);
    }

    [Fact]
    public async Task Flood_from_one_client_is_rejected_without_touching_the_contact_limit()
    {
        using var client = _factory
            .WithWebHostBuilder(host => host.UseSetting("FunnelRateLimit:PermitLimit", "2"))
            .CreateClient();
        var request = new FunnelEventRequest { Event = "homeViewed", Language = "es", Source = "direct" };

        for (var attempt = 0; attempt < 2; attempt++)
        {
            using var accepted = await client.PostAsJsonAsync(Endpoint, request, CancellationToken);
            Assert.Equal(HttpStatusCode.NoContent, accepted.StatusCode);
        }

        using var rejected = await client.PostAsJsonAsync(Endpoint, request, CancellationToken);
        using var contact = await client.PostAsJsonAsync(
            "/api/contact", Contact.ContactRequests.Valid(), CancellationToken);

        Assert.Equal(HttpStatusCode.TooManyRequests, rejected.StatusCode);
        Assert.Equal(HttpStatusCode.Accepted, contact.StatusCode);
    }

    [Fact]
    public async Task Failing_store_still_answers_the_visitor()
    {
        using var client = _factory
            .WithWebHostBuilder(host => host.ConfigureTestServices(services =>
                services.AddSingleton<IFunnelCounterStore, FailingStore>()))
            .CreateClient();
        var request = new FunnelEventRequest { Event = "formSent", Language = "en", Source = "other" };

        using var response = await client.PostAsJsonAsync(Endpoint, request, CancellationToken);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    // The real client, because the exception it throws after its retries is not the one of a refused request.
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Table_that_cannot_be_reached_still_answers_the_visitor(bool hangs)
    {
        using var handler = new UnreachableTable(hangs);
        using var http = new HttpClient(handler);
        var options = new TableClientOptions { Transport = new HttpClientTransport(http) };
        options.Retry.MaxRetries = 1;
        options.Retry.Delay = TimeSpan.Zero;
        options.Retry.NetworkTimeout = TimeSpan.FromMilliseconds(100);
        using var store = new TableFunnelCounterStore(new TableClient(
            new Uri("https://account.table.core.windows.net"), "FunnelCounts", new FixedCredential(), options));
        using var client = _factory
            .WithWebHostBuilder(host => host.ConfigureTestServices(services =>
                services.AddSingleton<IFunnelCounterStore>(store)))
            .CreateClient();
        var request = new FunnelEventRequest { Event = "formSent", Language = "en", Source = "other" };

        using var response = await client.PostAsJsonAsync(Endpoint, request, CancellationToken);

        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
        Assert.Equal(2, handler.Attempts);
    }

    private sealed class UnreachableTable(bool hangs) : HttpMessageHandler
    {
        public int Attempts { get; private set; }

        protected override async Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Attempts++;
            if (hangs)
            {
                await Task.Delay(Timeout.Infinite, cancellationToken);
            }

            throw new HttpRequestException("Connection refused.");
        }
    }

    private sealed class FailingStore : IFunnelCounterStore
    {
        public Task IncrementAsync(DateOnly day, FunnelEventRequest counted, CancellationToken cancellationToken) =>
            throw new RequestFailedException(503, "Down.");
    }
}
