namespace AiAgentsWeb.AgentCore;

/// <summary>The provider failed or gave an answer that cannot be shown. The message never holds conversation text.</summary>
public sealed class ProviderException : Exception
{
    public ProviderException()
    {
    }

    public ProviderException(string message)
        : base(message)
    {
    }

    public ProviderException(string message, Exception? innerException)
        : base(message, innerException)
    {
    }

    /// <summary>Whether the call may be billed. False when the provider did no processing.</summary>
    public bool ModelMayHaveRun { get; init; }

    /// <summary>Tokens of the failed call, when the provider reported them.</summary>
    public TokenUsage? Usage { get; init; }
}
