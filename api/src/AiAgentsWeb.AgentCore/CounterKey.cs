namespace AiAgentsWeb.AgentCore;

/// <summary>Where a row of counts is in its table.</summary>
public sealed record CounterKey(string Partition, string Row);
