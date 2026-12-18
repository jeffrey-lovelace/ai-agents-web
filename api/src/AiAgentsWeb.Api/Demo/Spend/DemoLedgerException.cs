namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>The spend ledger could not be read or written. The message holds a status code, never conversation text.</summary>
public sealed class DemoLedgerException : Exception
{
    public DemoLedgerException()
    {
    }

    public DemoLedgerException(string message)
        : base(message)
    {
    }

    public DemoLedgerException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
