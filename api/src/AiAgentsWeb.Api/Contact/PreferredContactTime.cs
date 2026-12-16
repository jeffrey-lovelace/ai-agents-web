using System.Text.Json.Serialization;

namespace AiAgentsWeb.Api.Contact;

[JsonConverter(typeof(JsonStringEnumConverter<PreferredContactTime>))]
public enum PreferredContactTime
{
    Any,
    Morning,
    Afternoon,
}
