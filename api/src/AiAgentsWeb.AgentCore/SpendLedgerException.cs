namespace AiAgentsWeb.AgentCore;

/// <summary>The spend ledger could not be read or written. The message holds a status code, never conversation text.</summary>
public sealed class SpendLedgerException : Exception
{
    public SpendLedgerException()
    {
    }

    public SpendLedgerException(string message)
        : base(message)
    {
    }

    public SpendLedgerException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
