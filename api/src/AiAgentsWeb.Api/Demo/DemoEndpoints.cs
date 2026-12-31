using AiAgentsWeb.AgentCore;
using Microsoft.AspNetCore.Mvc;

namespace AiAgentsWeb.Api.Demo;

public static class DemoEndpoints
{
    public const string MessagesPath = "/api/demo/messages";
    public const long MaxRequestBodyBytes = 64 * 1024;

    public static IEndpointRouteBuilder MapDemoEndpoints(this IEndpointRouteBuilder endpoints)
    {
        // The whole conversation travels each turn: 12 visitor and 12 agent messages. Other endpoints keep the
        // smaller limit of the server.
        endpoints.MapPost(MessagesPath, ReplyAsync).WithMetadata(new RequestSizeLimitAttribute(MaxRequestBodyBytes));
        return endpoints;
    }

    private static async Task<IResult> ReplyAsync(
        DemoMessageRequest request,
        DemoAgentService agent,
        HttpContext httpContext,
        CancellationToken cancellationToken)
    {
        // Behind the Container Apps ingress this is the visitor's address only because the forwarded headers are
        // trusted (ASPNETCORE_FORWARDEDHEADERS_ENABLED in infra/modules/api.bicep); without them every visitor
        // would share the ingress address and its allowance.
        var visitor = VisitorKey.From(httpContext.Connection.RemoteIpAddress);
        var outcome = await agent.ReplyAsync(request, visitor, cancellationToken);

        return outcome.Refusal is { } refusal
            ? TypedResults.Problem(
                statusCode: refusal.StatusCode,
                extensions: new Dictionary<string, object?> { ["code"] = refusal.Code })
            : TypedResults.Ok(outcome.Reply);
    }
}
