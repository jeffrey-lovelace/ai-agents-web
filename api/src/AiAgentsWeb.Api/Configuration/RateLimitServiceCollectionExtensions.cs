using System.Threading.RateLimiting;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Configuration;

public static class RateLimitServiceCollectionExtensions
{
    /// <summary>
    /// Adds a policy with a window per client address. The address only keys the limiter in memory: it is never
    /// stored or logged.
    /// </summary>
    public static IServiceCollection AddPerAddressRateLimit<TOptions>(
        this IServiceCollection services, string policyName, string sectionName)
        where TOptions : FixedWindowRateLimitOptions
    {
        services.AddOptions<TOptions>()
            .BindConfiguration(sectionName)
            .ValidateDataAnnotations()
            .ValidateOnStart();

        return services.AddRateLimiter(limiter =>
        {
            limiter.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
            limiter.AddPolicy(policyName, httpContext =>
            {
                var options = httpContext.RequestServices.GetRequiredService<IOptions<TOptions>>().Value;

                return RateLimitPartition.GetFixedWindowLimiter(
                    httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = options.PermitLimit,
                        Window = TimeSpan.FromMinutes(options.WindowMinutes),
                    });
            });
        });
    }
}
