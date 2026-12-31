namespace AiAgentsWeb.Agents.Agents;

/// <summary>An agent cannot be used. The message says why, without quoting what its files hold.</summary>
public sealed class InvalidAgentException : Exception
{
    public InvalidAgentException()
    {
    }

    public InvalidAgentException(string message)
        : base(message)
    {
    }

    public InvalidAgentException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
