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

    public DemoProviderException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
