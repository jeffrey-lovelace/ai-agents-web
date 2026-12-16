namespace AgentesIa.Api.Contact;

public static partial class ContactEndpoints
{
    public const string RateLimitPolicy = "contact";

    public static IEndpointRouteBuilder MapContactEndpoints(this IEndpointRouteBuilder app)
    {
        app.MapPost("/api/contact", HandleAsync)
            .WithName("CreateContact")
            .RequireRateLimiting(RateLimitPolicy)
            .ProducesValidationProblem()
            .Produces<ContactResponse>(StatusCodes.Status202Accepted);
        return app;
    }

    internal static async Task<IResult> HandleAsync(
        ContactRequest request,
        SpamFilter spamFilter,
        IContactStore store,
        TimeProvider clock,
        ILogger<SpamFilter> logger,
        CancellationToken cancellationToken)
    {
        if (spamFilter.IsLikelySpam(request))
        {
            // Respondemos igual que en un envío válido para no dar pistas al bot.
            LogSpam(logger);
            return Results.Accepted(value: new ContactResponse(Guid.NewGuid().ToString("N")));
        }

        var lead = ContactLead.From(request, clock);
        await store.SaveAsync(lead, cancellationToken);
        return Results.Accepted(value: new ContactResponse(lead.Id));
    }

    [LoggerMessage(Level = LogLevel.Information, Message = "Envío descartado por el filtro anti-spam.")]
    private static partial void LogSpam(ILogger logger);
}
