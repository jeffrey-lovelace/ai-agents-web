using AiAgentsWeb.Api.Contact;
using AiAgentsWeb.Api.Contact.Storage;

namespace AiAgentsWeb.Api.Tests.Contact;

public sealed class TableContactSubmissionStoreTests
{
    [Fact]
    public void Entity_is_partitioned_by_month_and_keeps_the_data()
    {
        var receivedAt = new DateTimeOffset(2026, 12, 31, 22, 30, 0, TimeSpan.FromHours(-4));
        var request = ContactRequests.Valid() with
        {
            Name = "  Ana Rojas ",
            Company = " ",
            PreferredDate = new DateOnly(2027, 1, 5),
        };
        var submission = ContactSubmission.Create(request, receivedAt);

        var entity = TableContactSubmissionStore.ToEntity(submission);

        Assert.Equal("2027-01", entity.PartitionKey);
        Assert.Equal($"20270101023000000-{submission.Id:N}", entity.RowKey);
        Assert.Equal("Ana Rojas", entity.GetString("Name"));
        Assert.Null(entity.GetString("Company"));
        Assert.Equal("2027-01-05", entity.GetString("PreferredDate"));
        Assert.Equal("Morning", entity.GetString("PreferredTime"));
    }
}
