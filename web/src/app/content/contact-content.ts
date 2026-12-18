import { ANSWER_TIME } from './answer-time';
import { ContactContent } from './site-content.model';

export const CONTACT_CONTENT: ContactContent = {
  privacyNote: $localize`Usamos estos datos solo para responder tu consulta.`,
  successHeading: $localize`Recibimos tu mensaje`,
  successText: $localize`Te respondemos al correo que nos dejaste, en ${ANSWER_TIME}:answerTime: como máximo.`,
  submitLabel: $localize`Enviar mensaje`,
  sendingLabel: $localize`Enviando`,
  reason: {
    label: $localize`Motivo`,
    placeholder: $localize`Elige un motivo`,
    error: $localize`Elige un motivo de la lista.`,
    options: [
      { value: 'BeforeBuying', label: $localize`Pregunta antes de comprar` },
      { value: 'AgentHelp', label: $localize`Ayuda con mi agente` },
      { value: 'Billing', label: $localize`Facturación` },
    ],
  },
  formHeading: $localize`Envíanos un mensaje`,
  questions: {
    heading: $localize`Preguntas frecuentes`,
    items: [
      {
        question: $localize`¿Cuánto cuesta un agente?`,
        answer: $localize`Tenemos tres paquetes con precio cerrado en dólares. Están en la página de precios. Si tu tarea no encaja en ninguno, te respondemos por escrito con el paquete que sí encaja o con un «no hacemos esto».`,
      },
      {
        question: $localize`¿Funciona con las herramientas que ya uso?`,
        answer: $localize`Podemos conectar agendas, correo, planillas y sistemas con API. Dinos cuáles usas y te confirmamos si se puede.`,
      },
      {
        question: $localize`¿Qué pongo en el mensaje si quiero automatizar una tarea?`,
        answer: $localize`Qué tarea es, quién la hace hoy, cuánto tiempo toma y qué herramientas usa. No incluyas contraseñas ni datos de tus clientes.`,
      },
      {
        question: $localize`¿Cómo pido ayuda con mi agente?`,
        answer: $localize`Con este mismo formulario: elige el motivo «Ayuda con mi agente» y cuéntanos qué pasó y cuándo. Respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
      },
    ],
  },
};
