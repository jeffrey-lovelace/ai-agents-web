using System.Text.Json.Serialization;

namespace AiAgentsWeb.Api.Contact;

/// <summary>Why someone writes.</summary>
[JsonConverter(typeof(JsonStringEnumConverter<ContactReason>))]
public enum ContactReason
{
    BeforeBuying,
    AgentHelp,
    Billing,
}
