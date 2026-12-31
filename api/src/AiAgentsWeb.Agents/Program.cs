using AiAgentsWeb.Agents;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Configuration;
using AiAgentsWeb.Agents.TestPage;

// The longest conversation in the scripts that take three bytes a character is about 70 KB.
const long MaxRequestBodyBytes = 128 * 1024;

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
builder.Services.AddRazorComponents();
builder.Services.AddAgents(builder.Configuration, builder.Environment);

var app = builder.Build();

if (args is [NewAgentCommand.Name, ..])
{
    return app.Services.GetRequiredService<NewAgentCommand>().Run(args.ElementAtOrDefault(1), Console.Out);
}

app.UseTrustedProxies();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseSecurityHeaders();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseStaticFiles();

app.MapHealthChecks("/health");
app.MapVisitorAddressCheck();
app.MapTestPageEndpoints();

await app.RunAsync();
return 0;
