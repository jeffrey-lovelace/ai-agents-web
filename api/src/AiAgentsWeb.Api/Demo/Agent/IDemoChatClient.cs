using AiAgentsWeb.AgentCore;
namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>The model behind the demo agent.</summary>
public interface IDemoChatClient
{
    /// <remarks>A prompt or answer stopped by the content filter is not a failure: see <see cref="DemoCompletion.Filtered"/>.</remarks>
    /// <exception cref="ProviderException">The provider failed or gave an answer that cannot be shown.</exception>
    /// <exception cref="OperationCanceledException">The token was cancelled.</exception>
    Task<DemoCompletion> CompleteAsync(DemoPrompt prompt, CancellationToken cancellationToken);
}
