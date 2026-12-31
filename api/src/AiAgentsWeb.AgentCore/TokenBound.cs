using System.Text;

namespace AiAgentsWeb.AgentCore;

public static class TokenBound
{
    // What the provider adds around each text.
    private const int TokensPerMessageFraming = 8;

    /// <summary>The most input tokens these messages can be billed: a token is at least one byte.</summary>
    public static int Of(IEnumerable<string> messages) =>
        messages.Sum(text => Encoding.UTF8.GetByteCount(text) + TokensPerMessageFraming);
}
