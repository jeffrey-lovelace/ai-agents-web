namespace AiAgentsWeb.Api.Demo;

public static class DemoEndpoints
{
    public const string MessagesPath = "/api/demo/messages";

    public static IEndpointRouteBuilder MapDemoEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost(MessagesPath, ReplyAsync);
        return endpoints;
    }

    private static async Task<IResult> ReplyAsync(
        DemoMessageRequest request,
        DemoAgentService agent,
        HttpContext httpContext,
        CancellationToken cancellationToken)
    {
        var visitor = httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        var outcome = await agent.ReplyAsync(request, visitor, cancellationToken);

        return outcome.Refusal is { } refusal
            ? TypedResults.Problem(
                statusCode: refusal.StatusCode,
                extensions: new Dictionary<string, object?> { ["code"] = refusal.Code })
            : TypedResults.Ok(outcome.Reply);
    }
}
