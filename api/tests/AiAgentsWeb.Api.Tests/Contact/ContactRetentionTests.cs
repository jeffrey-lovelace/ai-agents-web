using System.Globalization;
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
using Microsoft.Extensions.Logging.Abstractions;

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

    [Theory]
    // A shorter month ends the period on its last day.
    [InlineData("2027-03-31T12:00:00Z", 1, "2027-02-28T12:00:00Z")]
    [InlineData("2028-03-31T12:00:00Z", 1, "2028-02-29T12:00:00Z")]
    [InlineData("2027-05-31T12:00:00Z", 1, "2027-04-30T12:00:00Z")]
    [InlineData("2028-02-29T12:00:00Z", 12, "2027-02-28T12:00:00Z")]
    // Received on 29 February: still kept on 28 February a year later, deleted the next day.
    [InlineData("2029-02-28T23:59:00Z", 12, "2028-02-28T23:59:00Z")]
    [InlineData("2029-03-01T00:00:00Z", 12, "2028-03-01T00:00:00Z")]
    public async Task A_request_exactly_at_the_limit_is_kept_and_an_older_one_deleted(string now, int months, string limit)
    {
        var at = DateTimeOffset.Parse(limit, CultureInfo.InvariantCulture);
        var store = new InMemoryContactSubmissionStore();
        await store.SaveAsync(Received(at.AddMilliseconds(-1)), CancellationToken);
        await store.SaveAsync(Received(at), CancellationToken);
        var clock = new FixedClock(DateTimeOffset.Parse(now, CultureInfo.InvariantCulture));
        using var worker = new ContactRetentionWorker(store, clock, months, NullLogger<ContactRetentionWorker>.Instance);

        await worker.DeleteExpiredAsync(CancellationToken);

        Assert.Equal(at, Assert.Single(store.Submissions).ReceivedAt);
        Assert.Equal(new RetentionRun(clock.GetUtcNow(), 1, months), store.LastRun);
    }

    // The query takes row keys below the cutoff time, and a key that starts with that time sorts after it.
    [Fact]
    public void Table_row_received_exactly_at_the_limit_is_not_matched()
    {
        var row = TableContactSubmissionStore.ToEntity(
            Received(new DateTimeOffset(2028, 2, 29, 12, 0, 0, TimeSpan.Zero)));

        Assert.True(string.CompareOrdinal(row.RowKey, "20280229120000000") > 0);
    }

    [Fact]
    public async Task Table_store_records_the_run_without_inserting()
    {
        using var handler = new TableServiceWithOldRows();
        using var http = new HttpClient(handler);

        await TableStore(http).RecordRunAsync(
            new RetentionRun(TimeProvider.System.GetUtcNow(), 0, 12), CancellationToken);

        Assert.Equal(["PUT"], handler.Methods);
        Assert.Contains("PartitionKey='retention',RowKey='last-run'", handler.Path, StringComparison.Ordinal);
    }

    // The real client, to see what reaches the Table service: no POST, which would email the owner (ADR 9).
    [Fact]
    public async Task Table_store_deletes_by_keys_and_accepts_a_row_already_deleted()
    {
        using var handler = new TableServiceWithOldRows();
        using var http = new HttpClient(handler);
        var store = TableStore(http);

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

    private static TableContactSubmissionStore TableStore(HttpClient http) => new(new TableClient(
        new Uri("https://account.table.core.windows.net"),
        "ContactSubmissions",
        new FixedCredential(),
        new TableClientOptions { Transport = new HttpClientTransport(http) }));

    private static WebApplicationFactory<Program> WithPeriod(string months) =>
        new WebApplicationFactory<Program>().WithWebHostBuilder(builder => builder
            .UseEnvironment("Development")
            .UseSetting("ContactStorage:RetentionMonths", months));

    private static ContactSubmission Received(DateTimeOffset at) => ContactSubmission.Create(ContactRequests.Valid(), at);

    private sealed class FailingStore : IExpiringContactStore
    {
        public Task<int> DeleteReceivedBeforeAsync(DateTimeOffset cutoff, CancellationToken cancellationToken) =>
            throw new InvalidOperationException("secret");

        public Task RecordRunAsync(RetentionRun run, CancellationToken cancellationToken) =>
            throw new NotSupportedException("A failed deletion must not be recorded.");
    }

    private sealed class FixedClock(DateTimeOffset now) : TimeProvider
    {
        public override DateTimeOffset GetUtcNow() => now;
    }

    private sealed class TableServiceWithOldRows : HttpMessageHandler
    {
        public List<string> Methods { get; } = [];

        public string Query { get; private set; } = string.Empty;

        public string Path { get; private set; } = string.Empty;

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Methods.Add(request.Method.Method);
            Path = Uri.UnescapeDataString(request.RequestUri!.AbsolutePath);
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

            if (request.Method == HttpMethod.Put)
            {
                return Task.FromResult(new HttpResponseMessage(HttpStatusCode.NoContent));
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
