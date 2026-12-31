using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents.Configuration;

public static class TrustedProxiesExtensions
{
    /// <summary>
    /// Takes the visitor's address and scheme from the configured proxy. From anyone else they are ignored, because
    /// a forged address would dodge the limits per visitor.
    /// </summary>
    public static IApplicationBuilder UseTrustedProxies(this IApplicationBuilder app)
    {
        ArgumentNullException.ThrowIfNull(app);
        var proxies = app.ApplicationServices.GetRequiredService<IOptions<AgentsOptions>>().Value.TrustedProxies;
        if (proxies.Count == 0)
        {
            return app;
        }

        var options = new ForwardedHeadersOptions { ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto };
        options.KnownProxies.Clear();
        options.KnownIPNetworks.Clear();
        foreach (var network in proxies)
        {
            options.KnownIPNetworks.Add(System.Net.IPNetwork.Parse(network));
        }

        return app.UseForwardedHeaders(options);
    }
}
