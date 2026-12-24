using Azure.Core;
using Azure.Core.Pipeline;

namespace AiAgentsWeb.Api.Demo.Spend;

/// <summary>
/// The SDK's retries, except for a write conditional on an ETag. One that was committed and then repeated answers
/// 412, which reads as another caller's write, and the ledger would apply its change twice.
/// </summary>
internal sealed class UnrepeatedConditionalWritePolicy : RetryPolicy
{
    protected override bool ShouldRetry(HttpMessage message, Exception? exception) =>
        !IsConditional(message) && base.ShouldRetry(message, exception);

    protected override ValueTask<bool> ShouldRetryAsync(HttpMessage message, Exception? exception) =>
        IsConditional(message) ? ValueTask.FromResult(false) : base.ShouldRetryAsync(message, exception);

    private static bool IsConditional(HttpMessage message) => message.Request.Headers.Contains("If-Match");
}
