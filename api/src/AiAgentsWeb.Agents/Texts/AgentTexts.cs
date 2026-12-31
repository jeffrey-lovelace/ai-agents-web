using AiAgentsWeb.Agents.Agents;
using AiAgentsWeb.Agents.Chat;

namespace AiAgentsWeb.Agents.Texts;

/// <summary>What visitors read that the model does not write, in the agent's language.</summary>
public sealed record AgentTexts
{
    public required string HtmlLanguage { get; init; }

    public required string PasswordTitle { get; init; }

    public required string PasswordLabel { get; init; }

    public required string PasswordButton { get; init; }

    public required string PasswordWrong { get; init; }

    /// <summary>With the minutes to wait in place of {0}.</summary>
    public required string PasswordTooMany { get; init; }

    public required string TestLabel { get; init; }

    public required string Title { get; init; }

    public required string Notice { get; init; }

    public required string PrivacyLink { get; init; }

    public required string PrivacyMissing { get; init; }

    public required string MessagesLabel { get; init; }

    public required string VisitorName { get; init; }

    public required string AgentName { get; init; }

    public required string InputLabel { get; init; }

    public required string InputHint { get; init; }

    public required string SendButton { get; init; }

    public required string NewConversationButton { get; init; }

    public required string Waiting { get; init; }

    public required string SessionOver { get; init; }

    public required string ConversationOver { get; init; }

    public required string ConversationLimit { get; init; }

    public required string Unavailable { get; init; }

    public required string Handoff { get; init; }

    public required string DoesNotKnow { get; init; }

    public required string Filtered { get; init; }

    public required string ScriptedLabel { get; init; }

    public static AgentTexts For(AgentConfiguration agent)
    {
        ArgumentNullException.ThrowIfNull(agent);
        return agent.Language switch
        {
            "en" => English(agent),
            "pt" => Portuguese(agent),
            _ => Spanish(agent),
        };
    }

    /// <summary>What a visitor reads when there is no answer: what to do next, with the contact when it helps.</summary>
    public string Of(ChatRefusal refusal)
    {
        if (refusal == ChatRefusal.ConversationInvalid || refusal == ChatRefusal.ConversationExpired)
        {
            return ConversationOver;
        }

        return refusal == ChatRefusal.ConversationLimit ? $"{ConversationLimit} {Handoff}" : $"{Unavailable} {Handoff}";
    }

    private static AgentTexts Spanish(AgentConfiguration agent)
    {
        var handoff = $"Contacta con {agent.HandoffName}: {agent.HandoffContact}. Horario: {agent.HandoffHours}.";
        return new AgentTexts
        {
            HtmlLanguage = "es",
            PasswordTitle = "Página de prueba",
            PasswordLabel = "Contraseña",
            PasswordButton = "Entrar",
            PasswordWrong = "La contraseña no es correcta.",
            PasswordTooMany = "Demasiados intentos. Hasta que pase la espera no se acepta ninguna contraseña, tampoco la correcta. Tiempo de espera: {0} min.",
            TestLabel = "Página de prueba",
            Title = $"{agent.AgentName}, asistente de {agent.BusinessName}",
            Notice = "Soy un asistente automático, no una persona. Las respuestas las genera OpenAI, que recibe lo que escribes. No escribas datos personales.",
            PrivacyLink = "Cómo usamos tus datos (se abre en otra pestaña)",
            PrivacyMissing = "El texto de privacidad todavía no está publicado.",
            MessagesLabel = "Conversación",
            VisitorName = "Tú",
            AgentName = agent.AgentName!,
            InputLabel = "Tu mensaje",
            InputHint = "Hasta 500 caracteres. Enter envía y Mayús + Enter cambia de línea.",
            SendButton = "Enviar",
            NewConversationButton = "Nueva conversación",
            Waiting = "Escribiendo la respuesta...",
            SessionOver = "La sesión terminó. Recarga la página y escribe la contraseña otra vez.",
            ConversationOver = "Esta conversación ya no es válida. Empieza una nueva.",
            ConversationLimit = "Llegamos al límite de mensajes de esta conversación.",
            Unavailable = "Ahora no puedo responder.",
            Handoff = handoff,
            DoesNotKnow = $"No tengo esa información. {handoff}",
            Filtered = $"No puedo ayudar con eso. {handoff}",
            ScriptedLabel = "(Respuesta de prueba, sin IA)",
        };
    }

    private static AgentTexts English(AgentConfiguration agent)
    {
        var handoff = $"Contact {agent.HandoffName}: {agent.HandoffContact}. Hours: {agent.HandoffHours}.";
        return new AgentTexts
        {
            HtmlLanguage = "en",
            PasswordTitle = "Test page",
            PasswordLabel = "Password",
            PasswordButton = "Enter",
            PasswordWrong = "The password is not correct.",
            PasswordTooMany = "Too many attempts. Until the wait is over no password is accepted, not even the correct one. Time to wait: {0} min.",
            TestLabel = "Test page",
            Title = $"{agent.AgentName}, assistant of {agent.BusinessName}",
            Notice = "I am an automatic assistant, not a person. OpenAI writes the answers and receives what you type. Do not type personal data.",
            PrivacyLink = "How we use your data (opens in a new tab)",
            PrivacyMissing = "The privacy text is not published yet.",
            MessagesLabel = "Conversation",
            VisitorName = "You",
            AgentName = agent.AgentName!,
            InputLabel = "Your message",
            InputHint = "Up to 500 characters. Enter sends and Shift + Enter starts a new line.",
            SendButton = "Send",
            NewConversationButton = "New conversation",
            Waiting = "Writing the answer...",
            SessionOver = "The session ended. Reload the page and type the password again.",
            ConversationOver = "This conversation is no longer valid. Start a new one.",
            ConversationLimit = "We reached the message limit of this conversation.",
            Unavailable = "I cannot answer right now.",
            Handoff = handoff,
            DoesNotKnow = $"I do not have that information. {handoff}",
            Filtered = $"I cannot help with that. {handoff}",
            ScriptedLabel = "(Test answer, without AI)",
        };
    }

    private static AgentTexts Portuguese(AgentConfiguration agent)
    {
        var handoff = $"Fale com {agent.HandoffName}: {agent.HandoffContact}. Horário: {agent.HandoffHours}.";
        return new AgentTexts
        {
            HtmlLanguage = "pt-BR",
            PasswordTitle = "Página de teste",
            PasswordLabel = "Senha",
            PasswordButton = "Entrar",
            PasswordWrong = "A senha não está correta.",
            PasswordTooMany = "Muitas tentativas. Até terminar a espera nenhuma senha é aceita, nem a correta. Tempo de espera: {0} min.",
            TestLabel = "Página de teste",
            Title = $"{agent.AgentName}, assistente de {agent.BusinessName}",
            Notice = "Sou um assistente automático, não uma pessoa. As respostas são geradas pela OpenAI, que recebe o que você escreve. Não escreva dados pessoais.",
            PrivacyLink = "Como usamos seus dados (abre em outra aba)",
            PrivacyMissing = "O texto de privacidade ainda não foi publicado.",
            MessagesLabel = "Conversa",
            VisitorName = "Você",
            AgentName = agent.AgentName!,
            InputLabel = "Sua mensagem",
            InputHint = "Até 500 caracteres. Enter envia e Shift + Enter muda de linha.",
            SendButton = "Enviar",
            NewConversationButton = "Nova conversa",
            Waiting = "Escrevendo a resposta...",
            SessionOver = "A sessão terminou. Recarregue a página e digite a senha de novo.",
            ConversationOver = "Esta conversa não é mais válida. Comece uma nova.",
            ConversationLimit = "Chegamos ao limite de mensagens desta conversa.",
            Unavailable = "Não posso responder agora.",
            Handoff = handoff,
            DoesNotKnow = $"Não tenho essa informação. {handoff}",
            Filtered = $"Não posso ajudar com isso. {handoff}",
            ScriptedLabel = "(Resposta de teste, sem IA)",
        };
    }
}
