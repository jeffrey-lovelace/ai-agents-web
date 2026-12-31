using System.Text.Json;
using System.Text.Json.Nodes;
using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.TestPage;

namespace AiAgentsWeb.Agents.Tests;

/// <summary>An invented agent that a test can change before it is loaded.</summary>
internal sealed class TestAgent
{
    public TestAgent(string businessName, string information)
    {
        Information = information;
        Password = TestPassword.New();
        Id = AgentId.New();
        Configuration = new JsonObject
        {
            ["id"] = Id.ToString(),
            ["businessName"] = businessName,
            ["agentName"] = "Lina",
            ["language"] = "es",
            ["neverPromise"] = new JsonArray("Descuentos"),
            ["handoffName"] = $"Recepción de {businessName}",
            ["handoffContact"] = $"{Id}@example.com",
            ["handoffHours"] = "lunes a viernes de 9:00 a 18:00",
            ["outOfHoursMessage"] = "Te respondemos el siguiente día hábil.",
            ["timeZone"] = "America/La_Paz",
            ["testPasswordHash"] = TestPassword.Hash(Password),
        };
    }

    public AgentId Id { get; }

    public string Password { get; }

    public string Information { get; set; }

    public JsonObject Configuration { get; }

    public string Contact => (string)Configuration["handoffContact"]!;

    public string BusinessName => (string)Configuration["businessName"]!;

    public AgentFiles Files => new(Configuration.ToJsonString(new JsonSerializerOptions { WriteIndented = true }), Information);

    public void WriteTo(string folder)
    {
        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, FolderAgentSource.ConfigurationFile), Files.Configuration);
        File.WriteAllText(Path.Combine(folder, FolderAgentSource.InformationFile), Files.Information);
    }
}
