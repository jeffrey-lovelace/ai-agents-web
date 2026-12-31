using System.Globalization;
using Azure;
using Azure.Data.Tables;

namespace AiAgentsWeb.Api.Contact.Storage;

/// <summary>Stores submissions in Azure Table Storage, partitioned by month.</summary>
public sealed class TableContactSubmissionStore(TableClient tableClient)
    : IContactSubmissionStore, IExpiringContactStore
{
    public Task SaveAsync(ContactSubmission submission, CancellationToken cancellationToken) =>
        tableClient.AddEntityAsync(ToEntity(submission), cancellationToken);

    public async Task<int> DeleteReceivedBeforeAsync(DateTimeOffset cutoff, CancellationToken cancellationToken)
    {
        // The keys hold the reception time since the first row ever stored, so no other column is needed, or read.
        var utc = cutoff.UtcDateTime;
        var month = PartitionKeyOf(utc);
        var time = TimeKeyOf(utc);
        var expired = tableClient.QueryAsync<TableEntity>(
            TableClient.CreateQueryFilter($"PartitionKey le {month} and RowKey lt {time}"),
            select: ["PartitionKey", "RowKey"],
            cancellationToken: cancellationToken);

        var count = 0;
        await foreach (var row in expired)
        {
            await tableClient.DeleteEntityAsync(row.PartitionKey, row.RowKey, ETag.All, cancellationToken);
            count++;
        }

        return count;
    }

    // An upsert, because an insert would email the owner (ADR 9). Its partition sorts after every month, so the
    // deletion never matches it.
    public Task RecordRunAsync(RetentionRun run, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(run);

        var row = new TableEntity("retention", "last-run")
        {
            [nameof(RetentionRun.RanAt)] = run.RanAt,
            [nameof(RetentionRun.Deleted)] = run.Deleted,
            [nameof(RetentionRun.Months)] = run.Months,
        };
        return tableClient.UpsertEntityAsync(row, TableUpdateMode.Replace, cancellationToken);
    }

    public static TableEntity ToEntity(ContactSubmission submission)
    {
        ArgumentNullException.ThrowIfNull(submission);

        var receivedAt = submission.ReceivedAt.UtcDateTime;
        var rowKey = $"{TimeKeyOf(receivedAt)}-{submission.Id:N}";

        return new TableEntity(PartitionKeyOf(receivedAt), rowKey)
        {
            [nameof(ContactSubmission.ReceivedAt)] = submission.ReceivedAt,
            [nameof(ContactSubmission.Name)] = submission.Name,
            [nameof(ContactSubmission.Email)] = submission.Email,
            [nameof(ContactSubmission.Company)] = submission.Company,
            [nameof(ContactSubmission.Reason)] = submission.Reason.ToString(),
            [nameof(ContactSubmission.Message)] = submission.Message,
            [nameof(ContactSubmission.Language)] = submission.Language,
        };
    }

    private static string PartitionKeyOf(DateTime utc) => utc.ToString("yyyy-MM", CultureInfo.InvariantCulture);

    private static string TimeKeyOf(DateTime utc) => utc.ToString("yyyyMMddHHmmssfff", CultureInfo.InvariantCulture);
}
