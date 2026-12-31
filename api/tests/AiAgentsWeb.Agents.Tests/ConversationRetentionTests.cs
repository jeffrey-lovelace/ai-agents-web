using System.Net;
using System.Text;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Storage;
using AiAgentsWeb.Api.Tests.Demo;
using Azure;
using Azure.Core.Pipeline;
using Azure.Data.Tables;
using Microsoft.Extensions.Logging;

namespace AiAgentsWeb.Agents.Tests;

public sealed class ConversationRetentionTests : IDisposable
{
    private readonly CapturingLoggerProvider _logs = new();
    private readonly ILoggerFactory _loggers;

    public ConversationRetentionTests() => _loggers = LoggerFactory.Create(builder => builder.AddProvider(_logs));

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    public void Dispose()
    {
        _loggers.Dispose();
        _logs.Dispose();
    }

    [Fact]
    public async Task Rows_found_are_deleted_and_the_spend_stays()
    {
        var table = new FakeTableClient { QueryFinds = row => row.RowKey == "conversation-old" };
        foreach (var row in new[] { "conversation-old", "conversation-new", "spend-2026-12-31" })
        {
            table.Rows[("agent", row)] = new TableEntity("agent", row);
        }

        using var worker = Worker(new CounterTable(table));
        await worker.DeleteEndedAsync(CancellationToken);

        Assert.Equal(["conversation-new", "spend-2026-12-31"], table.Rows.Keys.Select(key => key.Item2).Order());
        Assert.Contains("Deleted the counts of 1 ended", Assert.Single(_logs.Messages), StringComparison.Ordinal);
    }

    [Fact]
    public async Task Failing_table_waits_for_the_next_day()
    {
        using var worker = Worker(new CounterTable(new FakeTableClient { FailWith = new RequestFailedException(503, "row text") }));

        await worker.DeleteEndedAsync(CancellationToken);

        Assert.Contains("status 503", Assert.Single(_logs.Messages), StringComparison.Ordinal);
        Assert.DoesNotContain("row text", _logs.Messages.Single().Split(Environment.NewLine)[0], StringComparison.Ordinal);
    }

    // The real client, to see the filter that reaches the Table service.
    [Fact]
    public async Task Only_conversations_unchanged_for_a_day_are_asked_for()
    {
        using var service = new EmptyTableService();
        using var http = new HttpClient(service);
        var client = new TableClient(
            new Uri("https://account.table.core.windows.net"), "AgentUsage", new TableSharedKeyCredential("account", "a2V5"),
            new TableClientOptions { Transport = new HttpClientTransport(http) });

        using var worker = Worker(new CounterTable(client));
        await worker.DeleteEndedAsync(CancellationToken);

        Assert.Contains("RowKey ge 'conversation-' and RowKey lt 'conversation.'", service.Query, StringComparison.Ordinal);
        Assert.Contains("Timestamp lt datetime'2026-12-30T14:30:00", service.Query, StringComparison.Ordinal);
    }

    private ConversationRetentionWorker Worker(CounterTable table) =>
        new(table, new TestClock(), _loggers.CreateLogger<ConversationRetentionWorker>());

    private sealed class EmptyTableService : HttpMessageHandler
    {
        public string Query { get; private set; } = "";

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Query = Uri.UnescapeDataString(request.RequestUri!.Query);
            return Task.FromResult(new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent("""{"value":[]}""", Encoding.UTF8, "application/json"),
            });
        }
    }
}
