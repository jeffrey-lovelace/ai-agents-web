using AiAgentsWeb.Api.Contact.Storage;
using AiAgentsWeb.Api.Funnel;
using AiAgentsWeb.Api.Funnel.Storage;
using Azure.Data.Tables;
using Azure.Identity;

namespace AiAgentsWeb.Api.Configuration;

public static class FunnelServiceCollectionExtensions
{
    public static IServiceCollection AddFunnel(this IServiceCollection services, IConfiguration configuration)
    {
        // The counters share the storage account of the contact requests, which fails the start without one
        // outside Development.
        var account = configuration.GetSection(ContactStorageOptions.SectionName).Get<ContactStorageOptions>()?.TableServiceUri;
        var tableName = (configuration.GetSection(FunnelStorageOptions.SectionName).Get<FunnelStorageOptions>()
            ?? new FunnelStorageOptions()).TableName;

        if (account is null)
        {
            services.AddSingleton<IFunnelCounterStore, InMemoryFunnelCounterStore>();
        }
        else
        {
            // Short, so a slow table does not pile up counts.
            var clientOptions = new TableClientOptions();
            clientOptions.Retry.NetworkTimeout = TimeSpan.FromSeconds(5);
            clientOptions.Retry.MaxRetries = 1;

            // The client stays inside the store: the TableClient in the container is the contact one.
            services.AddSingleton<IFunnelCounterStore>(_ => new TableFunnelCounterStore(
                new TableClient(account, tableName, new DefaultAzureCredential(), clientOptions)));
        }

        return services.AddPerAddressRateLimit<FunnelRateLimitOptions>(
            FunnelEndpoints.RateLimitPolicy, FunnelRateLimitOptions.SectionName);
    }
}
