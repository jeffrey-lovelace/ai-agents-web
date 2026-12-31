using System.Net;
using AiAgentsWeb.Agents.Configuration;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Agents;

public static class VisitorAddressCheck
{
    public const string Path = "/health/visitor-address";

    /// <summary>
    /// For the deployment: 204 when the limits see an address of a visitor, and 503 when it is the one of the proxy.
    /// It never says which address it is.
    /// </summary>
    public static IEndpointRouteBuilder MapVisitorAddressCheck(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapGet(Path, (HttpContext httpContext, IOptions<AgentsOptions> options) =>
            IsVisitor(httpContext.Connection.RemoteIpAddress, options.Value.TrustedProxies)
                ? Results.NoContent()
                : Results.StatusCode(StatusCodes.Status503ServiceUnavailable));
        return endpoints;
    }

    private static bool IsVisitor(IPAddress? address, IReadOnlyList<string> proxies)
    {
        if (address is null || IPAddress.IsLoopback(address))
        {
            return false;
        }

        var visitor = address.IsIPv4MappedToIPv6 ? address.MapToIPv4() : address;
        return !proxies.Any(network => IPNetwork.Parse(network).Contains(visitor));
    }
}
