using System.Globalization;
using AiAgentsWeb.Agents.Agents;

namespace AiAgentsWeb.Agents.TestPage;

/// <summary>
/// Remembers in a signed cookie that this browser knew the password of one agent. A new password ends the sessions
/// opened with the old one.
/// </summary>
public sealed class TestPageSession(TimeProvider timeProvider)
{
    public const string CookieName = "test-page";

    private const string Purpose = "test-page";
    private static readonly TimeSpan Duration = TimeSpan.FromHours(8);

    public void Open(HttpContext httpContext, AgentContext agent)
    {
        ArgumentNullException.ThrowIfNull(httpContext);
        ArgumentNullException.ThrowIfNull(agent);
        var expiresAt = timeProvider.GetUtcNow().Add(Duration).ToUnixTimeSeconds().ToString(CultureInfo.InvariantCulture);
        httpContext.Response.Cookies.Append(CookieName, $"{expiresAt}.{Sign(agent, expiresAt)}", new CookieOptions
        {
            HttpOnly = true,
            IsEssential = true,
            Path = TestPageEndpoints.PathOf(agent.Id),
            SameSite = SameSiteMode.Strict,
            // Browsers may refuse a secure cookie on http://localhost, the only address allowed without HTTPS.
            Secure = httpContext.Request.IsHttps || httpContext.Request.Host.Host != "localhost",
        });
    }

    public bool IsOpen(HttpContext httpContext, AgentContext agent)
    {
        ArgumentNullException.ThrowIfNull(httpContext);
        ArgumentNullException.ThrowIfNull(agent);
        return httpContext.Request.Cookies[CookieName]?.Split('.') is [var expiresAt, var signature]
            && agent.Signer.IsSignature(signature, Purpose, agent.Id, expiresAt, agent.Definition.Configuration.TestPasswordHash!)
            && long.Parse(expiresAt, CultureInfo.InvariantCulture) > timeProvider.GetUtcNow().ToUnixTimeSeconds();
    }

    private static string Sign(AgentContext agent, string expiresAt) =>
        agent.Signer.Sign(Purpose, agent.Id, expiresAt, agent.Definition.Configuration.TestPasswordHash!);
}
