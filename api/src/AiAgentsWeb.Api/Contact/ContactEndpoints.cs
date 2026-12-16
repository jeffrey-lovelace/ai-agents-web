namespace AiAgentsWeb.Api.Contact;

public static class ContactEndpoints
{
    public const string RateLimitPolicy = "contact";

    public static IEndpointRouteBuilder MapContactEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/api/contact", SubmitAsync)
            .RequireRateLimiting(RateLimitPolicy);

        return endpoints;
    }

    private static async Task<IResult> SubmitAsync(
        ContactRequest request,
        IContactService contactService,
        CancellationToken cancellationToken)
    {
        await contactService.SubmitAsync(request, cancellationToken);
        return TypedResults.Accepted((string?)null);
    }
}
