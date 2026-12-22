using System.Net;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using AiAgentsWeb.Api.Demo;
using AiAgentsWeb.Api.Demo.Agent;
using Azure;
using Azure.Core;
using Azure.Identity;
using Microsoft.Extensions.Options;

namespace AiAgentsWeb.Api.Tests.Demo;

public sealed class FoundryDemoChatClientTests
{
    private const string Filtered = """{"error":{"code":"content_filter"}}""";

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static DemoPrompt Prompt => DemoPrompt.From(DemoRequests.WithVisitorMessages(2), 400);

    [Fact]
    public void Body_puts_the_instructions_first_the_history_next_and_the_slots_last()
    {
        var body = FoundryDemoChatClient.Body(Prompt, "demo-agent");

        var messages = body["messages"]!.AsArray().Select(message => (Role: (string)message!["role"]!, Text: (string)message["content"]!)).ToList();
        Assert.Equal(["system", "user", "assistant", "user", "system"], messages.Select(message => message.Role));
        Assert.Equal(DemoClinicInstructions.Text, messages[0].Text);
        Assert.Equal("Pregunta 2", messages[3].Text);
        Assert.Equal("Free slots: tue-10:30, tue-16:00, wed-09:00. Fallback language, only if the visitor's messages do not show one: es.", messages[4].Text);
        Assert.Equal("demo-agent", (string)body["model"]!);
        Assert.Equal(400, (int)body["max_completion_tokens"]!);
        Assert.Equal("none", (string)body["reasoning_effort"]!);
        Assert.True((bool)body["response_format"]!["json_schema"]!["strict"]!);
    }

    [Fact]
    public void Answer_gives_the_reply_the_slot_and_the_tokens()
    {
        var completion = FoundryDemoChatClient.Read(Response("""{"reply":" Listo, martes 10:30. ","bookedSlot":"tue-10:30"}"""), "es");

        Assert.Equal(new DemoCompletion("Listo, martes 10:30.", "tue-10:30", new DemoTokenUsage(3_000, 2_048, 60)), completion);
    }

    [Fact]
    public void Answer_without_a_slot_books_nothing()
    {
        var completion = FoundryDemoChatClient.Read(Response("""{"reply":"Hola","bookedSlot":null}"""), "es");

        Assert.Null(completion.BookedSlot);
    }

    [Theory]
    [InlineData("length", """{"reply":"x","booked""")]
    [InlineData("stop", "not json")]
    [InlineData("stop", """{"reply":"  ","bookedSlot":null}""")]
    [InlineData("stop", """{"bookedSlot":null}""")]
    public void Answer_that_cannot_be_shown_is_a_provider_failure(string finishReason, string content)
    {
        var exception = Assert.Throws<DemoProviderException>(
            () => FoundryDemoChatClient.Read(Response(content, finishReason), "es"));

        Assert.True(exception.ModelMayHaveRun);
        Assert.Equal(new DemoTokenUsage(3_000, 2_048, 60), exception.Usage);
    }

    [Fact]
    public void Answer_without_usage_that_cannot_be_shown_reports_none()
    {
        var response = JsonDocument.Parse("""{"choices":[{"finish_reason":"length"}]}""").RootElement;

        var exception = Assert.Throws<DemoProviderException>(() => FoundryDemoChatClient.Read(response, "es"));

        Assert.True(exception.ModelMayHaveRun);
        Assert.Null(exception.Usage);
    }

    [Theory]
    [InlineData(HttpRequestError.NameResolutionError, false)]
    [InlineData(HttpRequestError.ConnectionError, false)]
    [InlineData(HttpRequestError.SecureConnectionError, false)]
    [InlineData(HttpRequestError.ResponseEnded, true)]
    [InlineData(HttpRequestError.Unknown, true)]
    public async Task Broken_call_tells_whether_the_model_may_have_run(HttpRequestError error, bool mayHaveRun)
    {
        using var handler = new BrokenHandler(error);

        var exception = await Assert.ThrowsAsync<DemoProviderException>(() => Client(handler).CompleteAsync(Prompt, CancellationToken));

        Assert.Equal($"The call failed: {error}.", exception.Message);
        Assert.Equal(mayHaveRun, exception.ModelMayHaveRun);
    }

    [Theory]
    [InlineData("null")]
    [InlineData("{}")]
    [InlineData("""{"prompt_tokens":"3000","completion_tokens":60}""")]
    [InlineData("""{"prompt_tokens":1.5,"completion_tokens":60}""")]
    public void Malformed_usage_counts_as_none(string usage)
    {
        var response = JsonDocument.Parse($$"""{"choices":[{"finish_reason":"content_filter"}],"usage":{{usage}}}""").RootElement;

        var completion = FoundryDemoChatClient.Read(response, "es");

        Assert.True(completion.IsFiltered);
        Assert.Null(completion.Usage);
    }

    [Fact]
    public async Task Filtered_prompt_counts_the_bytes_of_scripts_that_take_more_than_a_token_per_character()
    {
        using var handler = new RecordingHandler(HttpStatusCode.BadRequest, Filtered);
        var latin = DemoPrompt.From(DemoRequests.First("aaaa"), 400);
        var other = DemoPrompt.From(DemoRequests.First("中中中中"), 400);

        var first = await Client(handler).CompleteAsync(latin, CancellationToken);
        var second = await Client(handler).CompleteAsync(other, CancellationToken);

        Assert.Equal(first.Usage!.InputTokens + 8, second.Usage!.InputTokens);
    }

    [Theory]
    [InlineData("es", "Solo puedo ayudarte")]
    [InlineData("en", "I can only help")]
    [InlineData("pt", "Só posso ajudar")]
    public void Filtered_answer_gives_the_fixed_reply_in_the_page_language_and_the_tokens(string language, string start)
    {
        var completion = FoundryDemoChatClient.Read(
            Response("""{"reply":"partial text","bookedSlot":"tue-10:30"}""", "content_filter"), language);

        Assert.StartsWith(start, completion.Reply, StringComparison.Ordinal);
        Assert.Null(completion.BookedSlot);
        Assert.True(completion.IsFiltered);
        Assert.Equal(new DemoTokenUsage(3_000, 2_048, 60), completion.Usage);
    }

    [Fact]
    public async Task Filtered_prompt_gives_the_fixed_reply_without_the_body()
    {
        using var handler = new RecordingHandler(HttpStatusCode.BadRequest,
            """{"error":{"message":"Pregunta 2 was filtered","param":"prompt","code":"content_filter","status":400}}""");

        var completion = await Client(handler).CompleteAsync(Prompt, CancellationToken);

        Assert.StartsWith("Solo puedo ayudarte", completion.Reply, StringComparison.Ordinal);
        Assert.DoesNotContain("Pregunta 2", completion.Reply, StringComparison.Ordinal);
        Assert.Null(completion.BookedSlot);
        Assert.True(completion.IsFiltered);
    }

    [Fact]
    public async Task Filtered_prompt_counts_one_input_token_per_byte_sent_and_no_output()
    {
        using var handler = new RecordingHandler(HttpStatusCode.BadRequest, Filtered);

        var completion = await Client(handler).CompleteAsync(Prompt, CancellationToken);

        var sent = FoundryDemoChatClient.Body(Prompt, "demo-agent")["messages"]!.AsArray()
            .Sum(message => Encoding.UTF8.GetByteCount((string)message!["content"]!));
        Assert.Equal(new DemoTokenUsage(sent, 0, 0), completion.Usage);
    }

    [Fact]
    public async Task Filtered_prompt_never_counts_more_than_the_reserved_input()
    {
        using var handler = new RecordingHandler(HttpStatusCode.BadRequest, Filtered);

        var completion = await Client(handler, worstCaseInputTokens: 100).CompleteAsync(Prompt, CancellationToken);

        Assert.Equal(new DemoTokenUsage(100, 0, 0), completion.Usage);
    }

    [Theory]
    [InlineData("""{"error":{"code":"invalid_request_error"}}""")]
    [InlineData("""{"error":{"code":400}}""")]
    [InlineData("""{"error":"content_filter"}""")]
    [InlineData("""["content_filter"]""")]
    [InlineData("<html>content_filter</html>")]
    public async Task Other_bad_request_is_a_failure_that_cost_nothing(string body)
    {
        using var handler = new RecordingHandler(HttpStatusCode.BadRequest, body);

        var exception = await Assert.ThrowsAsync<DemoProviderException>(() => Client(handler).CompleteAsync(Prompt, CancellationToken));

        Assert.Equal("The provider answered 400.", exception.Message);
        Assert.False(exception.ModelMayHaveRun);
    }

    [Theory]
    [InlineData(HttpStatusCode.RequestTimeout, true)]
    [InlineData(HttpStatusCode.InternalServerError, true)]
    [InlineData(HttpStatusCode.BadGateway, true)]
    [InlineData(HttpStatusCode.ServiceUnavailable, true)]
    [InlineData(HttpStatusCode.GatewayTimeout, true)]
    [InlineData(HttpStatusCode.BadRequest, false)]
    [InlineData(HttpStatusCode.Forbidden, false)]
    [InlineData(HttpStatusCode.NotFound, false)]
    [InlineData(HttpStatusCode.Unauthorized, false)]
    [InlineData(HttpStatusCode.TooManyRequests, false)]
    public async Task Status_tells_whether_the_model_may_have_run(HttpStatusCode status, bool mayHaveRun)
    {
        using var handler = new RecordingHandler(status, "{}");

        var exception = await Assert.ThrowsAsync<DemoProviderException>(() => Client(handler).CompleteAsync(Prompt, CancellationToken));

        Assert.Equal(mayHaveRun, exception.ModelMayHaveRun);
    }

    [Fact]
    public async Task Call_uses_the_managed_identity_token_and_the_v1_path()
    {
        using var handler = new RecordingHandler(HttpStatusCode.OK, ResponseText("""{"reply":"Hola","bookedSlot":null}"""));
        var client = Client(handler);

        var completion = await client.CompleteAsync(Prompt, CancellationToken);

        Assert.Equal("Hola", completion.Reply);
        Assert.Equal(new Uri("https://ai-test.openai.azure.com/openai/v1/chat/completions"), handler.Request!.RequestUri);
        Assert.Equal("Bearer", handler.Request.Headers.Authorization!.Scheme);
        Assert.Equal("token-for-https://cognitiveservices.azure.com/.default", handler.Request.Headers.Authorization.Parameter);
    }

    [Theory]
    [InlineData(HttpStatusCode.TooManyRequests)]
    [InlineData(HttpStatusCode.InternalServerError)]
    [InlineData(HttpStatusCode.BadRequest)]
    public async Task Failed_call_does_not_carry_the_provider_body(HttpStatusCode status)
    {
        using var handler = new RecordingHandler(status, """{"error":"Pregunta 2 was filtered"}""");

        var exception = await Assert.ThrowsAsync<DemoProviderException>(() => Client(handler).CompleteAsync(Prompt, CancellationToken));

        Assert.Equal($"The provider answered {(int)status}.", exception.Message);
    }

    [Fact]
    public async Task Body_that_is_not_json_is_a_provider_failure()
    {
        using var handler = new RecordingHandler(HttpStatusCode.OK, "<html>gateway</html>");

        var exception = await Assert.ThrowsAsync<DemoProviderException>(() => Client(handler).CompleteAsync(Prompt, CancellationToken));

        Assert.True(exception.ModelMayHaveRun);
    }

    [Theory]
    [InlineData(typeof(AuthenticationFailedException))]
    [InlineData(typeof(CredentialUnavailableException))]
    [InlineData(typeof(RequestFailedException))]
    public async Task Credential_that_fails_is_a_provider_failure_without_its_text(Type failure)
    {
        using var handler = new RecordingHandler(HttpStatusCode.OK, "{}");
        var exception = (Exception)Activator.CreateInstance(failure, "token request for secret-tenant")!;

        var thrown = await Assert.ThrowsAsync<DemoProviderException>(
            () => Client(handler, new FakeCredential { Failure = exception }).CompleteAsync(Prompt, CancellationToken));

        Assert.DoesNotContain("secret-tenant", thrown.Message, StringComparison.Ordinal);
        Assert.Null(handler.Request);
    }

    private static FoundryDemoChatClient Client(
        HttpMessageHandler handler, TokenCredential? credential = null, int worstCaseInputTokens = 30_000) => new(
#pragma warning disable CA2000 // The client owns nothing that outlives the test; the handler is disposed by the test.
        new HttpClient(handler, disposeHandler: false),
#pragma warning restore CA2000
        credential ?? new FakeCredential(),
        Options.Create(new DemoOptions
        {
            Endpoint = new Uri("https://ai-test.openai.azure.com/"),
            Deployment = "demo-agent",
            WorstCaseInputTokens = worstCaseInputTokens,
        }));

    private static JsonElement Response(string content, string finishReason = "stop") =>
        JsonDocument.Parse(ResponseText(content, finishReason)).RootElement;

    private static string ResponseText(string content, string finishReason = "stop") => new JsonObject
    {
        ["choices"] = new JsonArray(new JsonObject
        {
            ["finish_reason"] = finishReason,
            ["message"] = new JsonObject { ["role"] = "assistant", ["content"] = content },
        }),
        ["usage"] = new JsonObject
        {
            ["prompt_tokens"] = 3_000,
            ["completion_tokens"] = 60,
            ["prompt_tokens_details"] = new JsonObject { ["cached_tokens"] = 2_048 },
        },
    }.ToJsonString();

    private sealed class FakeCredential : TokenCredential
    {
        public Exception? Failure { get; init; }

        public override AccessToken GetToken(TokenRequestContext requestContext, CancellationToken cancellationToken) =>
            Failure is not null ? throw Failure : new($"token-for-{string.Join(' ', requestContext.Scopes)}", DateTimeOffset.MaxValue);

        public override ValueTask<AccessToken> GetTokenAsync(TokenRequestContext requestContext, CancellationToken cancellationToken) =>
            ValueTask.FromResult(GetToken(requestContext, cancellationToken));
    }

    private sealed class BrokenHandler(HttpRequestError error) : HttpMessageHandler
    {
        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken) =>
            throw new HttpRequestException(error);
    }

    private sealed class RecordingHandler(HttpStatusCode status, string body) : HttpMessageHandler
    {
        public HttpRequestMessage? Request { get; private set; }

        protected override Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken cancellationToken)
        {
            Request = request;
            return Task.FromResult(new HttpResponseMessage(status) { Content = new StringContent(body, Encoding.UTF8, "application/json") });
        }
    }
}
