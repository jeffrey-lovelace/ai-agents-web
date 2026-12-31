using AiAgentsWeb.AgentCore;
namespace AiAgentsWeb.Api.Demo.Agent;

/// <summary>
/// The model's answer, as it gave it. The service checks the slot. Usage is an upper bound for a rejected prompt,
/// and null when the provider billed the turn without saying how much.
/// </summary>
public sealed record DemoCompletion(string Reply, string? BookedSlot, TokenUsage? Usage, bool IsFiltered = false)
    : IBilledAnswer
{
    /// <summary>
    /// The turn the provider's content filter stopped. The reply is fixed, in the page language, and repeats
    /// nothing of what the visitor wrote.
    /// </summary>
    public static DemoCompletion Filtered(string language, TokenUsage? usage) => new(
        language switch
        {
            "en" => "I can only help with the clinic and its appointments: services, prices, opening hours or booking a time. What do you need?",
            "pt" => "Só posso ajudar com a clínica e as consultas: serviços, preços, horários ou marcar uma consulta. Do que você precisa?",
            _ => "Solo puedo ayudarte con la clínica y sus citas: servicios, precios, horarios o reservar una hora. ¿Qué necesitas?",
        },
        BookedSlot: null,
        usage,
        IsFiltered: true);
}
