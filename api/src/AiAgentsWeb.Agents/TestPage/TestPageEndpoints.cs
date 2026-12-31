using System.Globalization;
using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;
using Microsoft.AspNetCore.Http.HttpResults;

namespace AiAgentsWeb.Agents.TestPage;

/// <summary>The private page where one agent is tried before it is handed over (ADR 13).</summary>
public static class TestPageEndpoints
{
    public const string PasswordField = "password";

    public static string PathOf(AgentId agent) => $"/test/{agent}";

    public static IEndpointRouteBuilder MapTestPageEndpoints(this IEndpointRouteBuilder endpoints)
    {
        var page = endpoints.MapGroup("/test/{agentId}");
        page.MapGet("", Show);
        page.MapPost("", EnterAsync);
        page.MapPost("/messages", ReplyAsync);
        return endpoints;
    }

    private static IResult Show(AgentId agentId, AgentCatalog catalog, TestPageSession session, HttpContext httpContext)
    {
        if (catalog.Find(agentId) is not { } agent)
        {
            return TypedResults.NotFound();
        }

        return session.IsOpen(httpContext, agent)
            ? new RazorComponentResult<ChatPage>(new { Agent = agent })
            : PasswordPageOf(agent, StatusCodes.Status200OK);
    }

    private static async Task<IResult> EnterAsync(
        AgentId agentId, AgentCatalog catalog, TestPageSession session, HttpContext httpContext, CancellationToken cancellationToken)
    {
        if (catalog.Find(agentId) is not { } agent)
        {
            return TypedResults.NotFound();
        }

        if (!httpContext.Request.HasFormContentType)
        {
            return TypedResults.StatusCode(StatusCodes.Status415UnsupportedMediaType);
        }

        if (!agent.PasswordAttempts.TryTake(VisitorOf(httpContext), out var wait))
        {
            httpContext.Response.Headers.RetryAfter = Math.Ceiling(wait.TotalSeconds).ToString(CultureInfo.InvariantCulture);
            var minutes = Math.Ceiling(wait.TotalMinutes);
            var error = string.Format(CultureInfo.InvariantCulture, agent.Texts.PasswordTooMany, minutes);
            return PasswordPageOf(agent, StatusCodes.Status429TooManyRequests, error);
        }

        var form = await httpContext.Request.ReadFormAsync(cancellationToken);
        if (!TestPassword.Matches(agent.Definition.Configuration.TestPasswordHash!, form[PasswordField].ToString()))
        {
            return PasswordPageOf(agent, StatusCodes.Status403Forbidden, agent.Texts.PasswordWrong);
        }

        session.Open(httpContext, agent);
        return TypedResults.Redirect(PathOf(agent.Id));
    }

    private static async Task<IResult> ReplyAsync(
        AgentId agentId,
        ChatRequestBody request,
        AgentCatalog catalog,
        TestPageSession session,
        AgentService service,
        HttpContext httpContext,
        CancellationToken cancellationToken)
    {
        if (catalog.Find(agentId) is not { } agent)
        {
            return TypedResults.NotFound();
        }

        if (!session.IsOpen(httpContext, agent))
        {
            return Problem(StatusCodes.Status401Unauthorized, "session_over", agent.Texts.SessionOver);
        }

        var outcome = await service.ReplyAsync(agent, request, VisitorOf(httpContext), cancellationToken);
        return outcome.Refusal is { } refusal
            ? Problem(refusal.StatusCode, refusal.Code, agent.Texts.Of(refusal))
            : TypedResults.Ok(outcome.Reply);
    }

    private static string VisitorOf(HttpContext httpContext) => VisitorKey.From(httpContext.Connection.RemoteIpAddress);

    private static ProblemHttpResult Problem(int statusCode, string code, string detail) => TypedResults.Problem(
        detail, statusCode: statusCode, extensions: new Dictionary<string, object?> { ["code"] = code });

    private static RazorComponentResult<PasswordPage> PasswordPageOf(AgentContext agent, int statusCode, string? error = null) =>
        new(new { agent.Texts, Error = error }) { StatusCode = statusCode };
}
