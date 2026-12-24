namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>The provider failed or gave an answer that cannot be shown. The message never holds conversation text.</summary>
public sealed class DemoProviderException : Exception
{
    public DemoProviderException()
    {
    }

    public DemoProviderException(string message)
        : base(message)
    {
    }

    public DemoProviderException(string message, Exception? innerException)
        : base(message, innerException)
    {
    }

    /// <summary>Whether the call may be billed. False when the provider did no processing.</summary>
    public bool ModelMayHaveRun { get; init; }

    /// <summary>Tokens of the failed call, when the provider reported them.</summary>
    public DemoTokenUsage? Usage { get; init; }
}
