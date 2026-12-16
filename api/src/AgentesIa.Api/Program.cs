using System.Threading.RateLimiting;
using AgentesIa.Api.Contact;
using AgentesIa.Api.Cors;
using Azure.Data.Tables;
using Azure.Identity;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddProblemDetails();
builder.Services.AddValidation();
builder.Services.AddHealthChecks();
builder.Services.AddSingleton(TimeProvider.System);

builder.Services.Configure<SpamFilterOptions>(builder.Configuration.GetSection(SpamFilterOptions.Section));
builder.Services.AddSingleton<SpamFilter>();

// Almacenamiento de contactos: Azure Table Storage con identidad administrada si está configurado;
// si no, solo se registran en el log (desarrollo local).
var storage = builder.Configuration.GetSection(ContactStorageOptions.Section).Get<ContactStorageOptions>();
if (storage?.TableEndpoint is not null)
{
    builder.Services.AddSingleton(_ =>
    {
        var client = new TableClient(storage.TableEndpoint, storage.TableName, new DefaultAzureCredential());
        client.CreateIfNotExists();
        return client;
    });
    builder.Services.AddSingleton<IContactStore, TableContactStore>();
}
else
{
    builder.Services.AddSingleton<IContactStore, LoggingContactStore>();
}

// CORS: solo los orígenes de la web configurados por entorno (Cors:AllowedOrigins).
// Cors:AllowedOriginPatterns admite '*' para los entornos de vista previa (solo en dev).
var originMatcher = new OriginMatcher(
    builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [],
    builder.Configuration.GetSection("Cors:AllowedOriginPatterns").Get<string[]>() ?? []);
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy
    .SetIsOriginAllowed(originMatcher.IsAllowed)
    .WithMethods("POST")
    .WithHeaders("Content-Type")));

// Límite de envíos por IP para el formulario.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy(ContactEndpoints.RateLimitPolicy, context =>
    {
        var limits = context.RequestServices.GetRequiredService<IOptions<RateLimitOptions>>().Value;
        return RateLimitPartition.GetFixedWindowLimiter(
            context.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = limits.PermitLimit,
                Window = TimeSpan.FromSeconds(limits.WindowSeconds),
                QueueLimit = 0,
            });
    });
});
builder.Services.Configure<RateLimitOptions>(builder.Configuration.GetSection(RateLimitOptions.Section));

// App Service termina TLS en el balanceador: tomar la IP real del cliente.
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
    options.ForwardLimit = 1;
});

builder.Services.AddHsts(options =>
{
    options.MaxAge = TimeSpan.FromDays(730);
    options.IncludeSubDomains = true;
    options.Preload = true;
});

var app = builder.Build();

app.UseForwardedHeaders();
app.UseExceptionHandler();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}
app.UseHttpsRedirection();

app.Use(async (context, next) =>
{
    var headers = context.Response.Headers;
    headers.XContentTypeOptions = "nosniff";
    headers.XFrameOptions = "DENY";
    headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
    headers["Referrer-Policy"] = "no-referrer";
    await next();
});

app.UseCors();
app.UseRateLimiter();

app.MapHealthChecks("/health");
app.MapContactEndpoints();

app.Run();

/// <summary>Punto de entrada; público para las pruebas de integración.</summary>
public partial class Program;
