using System.Net;
using System.Net.Sockets;

namespace AiAgentsWeb.Api.Demo;

/// <summary>
/// The partition of the visitor limits. One household or device holds a whole IPv6 /64, so grouping by the full
/// address would give a visitor billions of allowances.
/// </summary>
public static class DemoVisitorKey
{
    public const string Unknown = "unknown";

    public static string From(IPAddress? address)
    {
        if (address is null)
        {
            return Unknown;
        }

        if (address.IsIPv4MappedToIPv6)
        {
            address = address.MapToIPv4();
        }

        if (address.AddressFamily != AddressFamily.InterNetworkV6)
        {
            return address.ToString();
        }

        Span<byte> bytes = stackalloc byte[16];
        address.TryWriteBytes(bytes, out _);
        bytes[8..].Clear();
        return new IPAddress(bytes).ToString() + "/64";
    }
}
