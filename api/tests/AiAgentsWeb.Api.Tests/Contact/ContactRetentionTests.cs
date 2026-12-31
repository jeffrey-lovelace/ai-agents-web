using System.Net;
using System.Text;
using AiAgentsWeb.Api.Contact;
using AiAgentsWeb.Api.Contact.Storage;
using AiAgentsWeb.Api.Tests.Demo;
using AiAgentsWeb.Api.Tests.Funnel;
using Azure.Core.Pipeline;
using Azure.Data.Tables;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace AiAgentsWeb.Api.Tests.Contact;

public sealed class ContactRetentionTests
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Deletes_only_the_requests_older_than_the_period()
    {
        var store = new InMemoryContactSubmissionStore();
        var now = TimeProvider.System.GetUtcNow();
        await store.SaveAsync(Received(now.AddMonths(-13)), CancellationToken);
        await store.SaveAsync(Received(now.AddMonths(-11)), CancellationToken);
        using var logs = new CapturingLoggerProvider();
        using var loggers = LoggerFactory.Create(builder => builder.AddProvider(logs));
        using var worker = new ContactRetentionWorker(
            store, TimeProvider.System, 12, loggers.CreateLogger<ContactRetentionWorker>());

        await worker.DeleteExpiredAsync(CancellationToken);

        Assert.Equal(now.AddMonths(-11), Assert.Single(store.Submissions).ReceivedAt);
        var log = string.Join('\n', logs.Messages);
        Assert.Contains("deleted 1 ", log, StringComparison.Ordinal);
        Assert.DoesNotContain(ContactRequests.Valid().Name, log, StringComparison.Ordinal);
        Assert.DoesNotContain(ContactRequests.Valid().Email, log, StringComparison.Ordinal);
        Assert.DoesNotContain(ContactRequests.Valid().Message, log, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Failing_store_is_logged_without_its_message_and_does_not_throw()
    {
        using var logs = new CapturingLoggerProvider();
        using var loggers = LoggerFactory.Create(builder => builder.AddProvider(logs));
        using var worker = new ContactRetentionWorker(
            new FailingStore(), TimeProvider.System, 12, loggers.CreateLogger<ContactRetentionWorker>());

        await worker.DeleteExpiredAsync(CancellationToken);

        var log = Assert.Single(logs.Messages);
        Assert.Contains(nameof(InvalidOperationException), log, StringComparison.Ordinal);
        Assert.DoesNotContain("secret", log, StringComparison.Ordinal);
    }

    // The real client, to see what reaches the Table service: no POST, which would email the owner (ADR 9).
    [Fact]
    public async Task Table_store_deletes_by_keys_and_accepts_a_row_already_deleted()
    {
        using var handler = new TableServiceWithOldRows();
        using var http = new HttpClient(handler);
        var options = new TableClientOptions { Transport = new HttpClientTransport(http) };
        var store = new TableContactSubmissionStore(new TableClient(
            new Uri("https://account.table.core.windows.net"), "ContactSubmissions", new FixedCredential(), options));

        var count = await store.DeleteReceivedBeforeAsync(
            new DateTimeOffset(2026, 12, 31, 22, 0, 0, TimeSpan.FromHours(-4)), CancellationToken);

        Assert.Equal(2, count);
        Assert.Equal(["GET", "DELETE", "DELETE"], handler.Methods);
        Assert.Contains(
            "PartitionKey le '2027-01' and RowKey lt '20270101020000000'", handler.Query, StringComparison.Ordinal);
    }

    [Fact]
    public void No_period_means_no_job()
    {
        using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(
            builder => builder.UseEnvironment("Development"));

        Assert.DoesNotContain(factory.Services.GetServices<IHostedService>(), service => service is ContactRetentionWorker);
    }

    [Fact]
    public void A_period_starts_the_job()
    {
        using var factory = WithPeriod("12");

        Assert.Contains(factory.Services.GetServices<IHostedService>(), service => service is ContactRetentionWorker);
    }

    [Fact]
    public void A_period_below_one_month_stops_the_start()
    {
        using var factory = WithPeriod("0");

        Assert.Throws<InvalidOperationException>(() => factory.Services);
    }

    private static WebApplicationFactory<Program> WithPeriod(string months) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder => builder
            .UseEnvironment("Development")
            .UseSetting("ContactStorage:RetentionMonths", months));

    private static ContactSubmission Received(DateTimeOffset at) => ContactSubmission.Create(ContactRequests.Valid(), at);

    private sealed class FailingStore : IExpiringContactStore
    {
        public Task<int> DeleteReceivedBeforeAsync(DateTimeOffset cutoff, CancellationToken cancellationToken) =>
            throw new InvalidOperationException("secret");
    }

    private sealed class TableServiceWithOldRows : HttpMessageHandler
    {
        public List<string> Methods { get; } = [];

        public string Query { get; private set; } = string.Empty;

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Methods.Add(request.Method.Method);
            if (request.Method == HttpMethod.Get)
            {
                Query = Uri.UnescapeDataString(request.RequestUri!.Query).Replace('+', ' ');
                return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)
                {
                    Content = new StringContent(
                        """{"value":[{"PartitionKey":"2026-10","RowKey":"a"},{"PartitionKey":"2026-11","RowKey":"b"}]}""",
                        Encoding.UTF8,
                        "application/json"),
                });
            }

            // The second one was deleted by another instance in the meantime.
            var status = Methods.Count == 2 ? HttpStatusCode.NoContent : HttpStatusCode.NotFound;
            return Task.FromResult(new HttpResponseMessage(status)
            {
                Content = new StringContent(
                    status == HttpStatusCode.NotFound
                        ? """{"odata.error":{"code":"ResourceNotFound","message":{"value":"Gone."}}}"""
                        : string.Empty,
                    Encoding.UTF8,
                    "application/json"),
            });
        }
    }
}
