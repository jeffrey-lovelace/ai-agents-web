namespace AiAgentsWeb.Api.Demo;

/// <summary>Either a reply or a refusal, never both.</summary>
public sealed record DemoOutcome
{
    private DemoOutcome(DemoReply? reply, DemoRefusal? refusal)
    {
        Reply = reply;
        Refusal = refusal;
    }

    public DemoReply? Reply { get; }

    public DemoRefusal? Refusal { get; }

    public static DemoOutcome Replied(DemoReply reply) => new(reply, null);

    public static DemoOutcome Refused(DemoRefusal refusal) => new(null, refusal);
}
