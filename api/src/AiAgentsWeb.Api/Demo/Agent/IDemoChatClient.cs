namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>The model behind the demo agent.</summary>
public interface IDemoChatClient
{
    /// <exception cref="DemoProviderException">The provider failed, refused or filtered the answer.</exception>
    /// <exception cref="OperationCanceledException">The token was cancelled.</exception>
    Task<DemoCompletion> CompleteAsync(DemoPrompt prompt, CancellationToken cancellationToken);
}
