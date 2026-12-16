using System.Globalization;
using Azure.Data.Tables;

namespace AiAgentsWeb.Api.Contact.Storage;

/// <summary>Stores submissions in Azure Table Storage, partitioned by month.</summary>
public sealed class TableContactSubmissionStore(TableClient tableClient) : IContactSubmissionStore
{
    public Task SaveAsync(ContactSubmission submission, CancellationToken cancellationToken) =>
        tableClient.AddEntityAsync(ToEntity(submission), cancellationToken);

    public static TableEntity ToEntity(ContactSubmission submission)
    {
        ArgumentNullException.ThrowIfNull(submission);

        var receivedAt = submission.ReceivedAt.UtcDateTime;
        var partitionKey = receivedAt.ToString("yyyy-MM", CultureInfo.InvariantCulture);
        var rowKey = string.Create(CultureInfo.InvariantCulture, $"{receivedAt:yyyyMMddHHmmssfff}-{submission.Id:N}");

        return new TableEntity(partitionKey, rowKey)
        {
            [nameof(ContactSubmission.ReceivedAt)] = submission.ReceivedAt,
            [nameof(ContactSubmission.Name)] = submission.Name,
            [nameof(ContactSubmission.Email)] = submission.Email,
            [nameof(ContactSubmission.Company)] = submission.Company,
            [nameof(ContactSubmission.Phone)] = submission.Phone,
            [nameof(ContactSubmission.Message)] = submission.Message,
            [nameof(ContactSubmission.PreferredDate)] =
                submission.PreferredDate?.ToString("O", CultureInfo.InvariantCulture),
            [nameof(ContactSubmission.PreferredTime)] = submission.PreferredTime.ToString(),
        };
    }
}
