using AiAgentsWeb.Api.Configuration;
using AiAgentsWeb.Api.Contact;
using AiAgentsWeb.Api.Demo;

// The demo sends its whole conversation each turn: up to 12 visitor and 12 agent messages.
const long MaxRequestBodyBytes = 64 * 1024;

var builder = WebApplication.CreateBuilder(args);

builder.WebHost.ConfigureKestrel(kestrel =>
{
    kestrel.AddServerHeader = false;
    kestrel.Limits.MaxRequestBodySize = MaxRequestBodyBytes;
});

// Malformed bodies answer 400 in every environment; Development would throw and answer 500.
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = false);
builder.Services.AddProblemDetails();
builder.Services.AddValidation();
builder.Services.AddHealthChecks();
builder.Services.AddWebCors(builder.Configuration);
builder.Services.AddContact(builder.Configuration, builder.Environment);
builder.Services.AddDemo(builder.Configuration, builder.Environment);

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
    app.UseHttpsRedirection();
}

// CORS runs before the rate limiter so the browser can read 429 responses.
app.UseCors();
app.UseRateLimiter();

app.MapHealthChecks("/health");
app.MapContactEndpoints();
app.MapDemoEndpoints();

await app.RunAsync();
