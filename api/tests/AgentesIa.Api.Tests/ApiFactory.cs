using System.Collections.Concurrent;
using AgentesIa.Api.Contact;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace AgentesIa.Api.Tests;

/// <summary>Levanta la API en memoria con un almacenamiento de contactos falso.</summary>
public sealed class ApiFactory : WebApplicationFactory<Program>
{
    public InMemoryContactStore Store { get; } = new();

    public int PermitLimit { get; init; } = 100;

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("RateLimit:PermitLimit", PermitLimit.ToString(System.Globalization.CultureInfo.InvariantCulture));
        builder.UseSetting("Cors:AllowedOrigins:0", "https://web.example.com");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<IContactStore>();
            services.AddSingleton<IContactStore>(Store);
        });
    }
}

public sealed class InMemoryContactStore : IContactStore
{
    public ConcurrentBag<ContactLead> Leads { get; } = [];

    public Task SaveAsync(ContactLead lead, CancellationToken cancellationToken)
    {
        Leads.Add(lead);
        return Task.CompletedTask;
    }
}
