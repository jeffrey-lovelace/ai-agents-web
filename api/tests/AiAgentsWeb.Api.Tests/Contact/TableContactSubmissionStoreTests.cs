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
            Reason = ContactReason.AgentHelp,
            Language = "pt",
        };
        var submission = ContactSubmission.Create(request, receivedAt);

        var entity = TableContactSubmissionStore.ToEntity(submission);

        Assert.Equal("2027-01", entity.PartitionKey);
        Assert.Equal($"20270101023000000-{submission.Id:N}", entity.RowKey);
        Assert.Equal("Ana Rojas", entity.GetString("Name"));
        Assert.Null(entity.GetString("Company"));
        Assert.Equal("AgentHelp", entity.GetString("Reason"));
        Assert.Equal("pt", entity.GetString("Language"));
    }

    [Fact]
    public void Entity_of_a_request_without_a_language_has_no_language()
    {
        var submission = ContactSubmission.Create(ContactRequests.Valid() with { Language = null }, DateTimeOffset.UnixEpoch);

        var entity = TableContactSubmissionStore.ToEntity(submission);

        Assert.Null(entity.GetString("Language"));
    }
}
