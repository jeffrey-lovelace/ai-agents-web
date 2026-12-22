namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>The model's answer, as it gave it. The service checks the slot.</summary>
public sealed record DemoCompletion(string Reply, string? BookedSlot, DemoTokenUsage Usage);
