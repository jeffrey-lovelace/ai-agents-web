using AiAgentsWeb.AgentCore;
using AiAgentsWeb.Api.Demo.Agent;

namespace AiAgentsWeb.Api.Tests.Demo;

/// <summary>Answers what the test tells it to, and remembers what it was asked.</summary>
internal sealed class FakeDemoChatClient : IDemoChatClient
{
    public static readonly TokenUsage Usage = new(InputTokens: 4_000, CachedInputTokens: 1_000, OutputTokens: 100);

    public Func<DemoPrompt, CancellationToken, Task<DemoCompletion>> Answer { get; set; } =
        (_, _) => Task.FromResult(new DemoCompletion("Una limpieza cuesta 35 dólares.", null, Usage));

    public List<DemoPrompt> Prompts { get; } = [];

    public Task<DemoCompletion> CompleteAsync(DemoPrompt prompt, CancellationToken cancellationToken)
    {
        Prompts.Add(prompt);
        return Answer(prompt, cancellationToken);
    }
}
