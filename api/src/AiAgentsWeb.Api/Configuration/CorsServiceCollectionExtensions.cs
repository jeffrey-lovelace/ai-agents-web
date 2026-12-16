namespace AiAgentsWeb.Api.Configuration;

public static class CorsServiceCollectionExtensions
{
    public const string AllowedOriginsKey = "Cors:AllowedOrigins";

    /// <summary>Allows only the configured web origins, and only what the contact form needs.</summary>
    public static IServiceCollection AddWebCors(this IServiceCollection services, IConfiguration configuration)
    {
        var allowedOrigins = configuration.GetSection(AllowedOriginsKey).Get<string[]>() ?? [];

        return services.AddCors(cors => cors.AddDefaultPolicy(policy => policy
            .WithOrigins(allowedOrigins)
            .WithMethods(HttpMethods.Post)
            .WithHeaders("Content-Type")));
    }
}
