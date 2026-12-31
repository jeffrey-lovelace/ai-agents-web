import { DemoDay } from '../core/demo/demo-week';

/** One message of the recorded example conversation. */
export interface RecordedDemoMessage {
  readonly fromVisitor: boolean;
  readonly text: string;
}

/** The live demo agent on /demos (issue 15): an invented dental clinic. */
export const DEMO_CHAT_CONTENT = {
  heading: $localize`Prueba el agente de citas`,
  intro: $localize`Habla con la recepción de «Sonrisa Clara», una clínica dental inventada. Pregunta por precios u horarios y pide una cita: la agenda de ejemplo cambia cuando el agente la confirma.`,
  notice: $localize`Es una demostración con inteligencia artificial: puede equivocarse. La clínica no existe y no se reserva nada de verdad. No escribas datos personales. Microsoft procesa lo que escribes para generar la respuesta y nosotros no guardamos la conversación.`,
  suggestionsLabel: $localize`Puedes empezar con`,
  suggestions: [
    $localize`¿Qué horarios tienen libres esta semana?`,
    $localize`¿Cuánto cuesta una limpieza?`,
    $localize`Me duele una muela, ¿qué tomo?`,
  ],
  conversationLabel: $localize`Conversación con el agente`,
  visitorName: $localize`Tú`,
  agentName: $localize`Agente`,
  empty: $localize`Todavía no hay mensajes.`,
  waiting: $localize`El agente está escribiendo…`,
  messagesLeft: (count: number) =>
    $localize`Mensajes que te quedan en esta conversación: ${count}:count:`,
  calendar: {
    heading: $localize`Agenda de ejemplo`,
    note: $localize`Semana inventada de la clínica.`,
    free: $localize`Libre`,
    booked: $localize`Reservada en esta demo`,
    bookedStatus: (day: string, time: string) => $localize`Reservado: ${day}:day: ${time}:time:`,
    days: {
      mon: $localize`Lunes`,
      tue: $localize`Martes`,
      wed: $localize`Miércoles`,
      thu: $localize`Jueves`,
      fri: $localize`Viernes`,
      sat: $localize`Sábado`,
    } satisfies Record<DemoDay, string>,
  },
  failures: {
    retryable: $localize`El agente no pudo responder. Tu conversación sigue aquí: intenta otra vez.`,
    timeout: $localize`El agente tardó demasiado. Tu conversación sigue aquí: intenta otra vez.`,
    retry: $localize`Intentar otra vez`,
    conversationLimit: (max: number) =>
      $localize`Llegaste a los ${max}:max: mensajes de esta conversación. Puedes empezar otra.`,
    invalid: $localize`No pudimos enviar ese mensaje. Empieza otra conversación.`,
    visitorLimit: $localize`Ya usaste las conversaciones de prueba de hoy. Vuelve mañana o mira cómo sería tener este agente en tu negocio.`,
    dailyLimit: $localize`La demo en vivo llegó a su límite de hoy. Mientras tanto, esta es una conversación grabada de ejemplo.`,
  },
  recordedLabel: $localize`Conversación grabada de ejemplo, no en vivo`,
  recorded: [
    { fromVisitor: true, text: $localize`Hola, ¿cuánto cuesta una limpieza?` },
    {
      fromVisitor: false,
      text: $localize`Una limpieza cuesta 35 dólares y dura unos 45 minutos. ¿Quieres que te proponga horarios libres?`,
    },
    { fromVisitor: true, text: $localize`Sí, mejor por la mañana.` },
    {
      fromVisitor: false,
      text: $localize`Tengo libres el martes a las 10:30, el miércoles a las 9:00 y el viernes a las 8:30. ¿Cuál prefieres?`,
    },
    { fromVisitor: true, text: $localize`El miércoles a las 9.` },
    {
      fromVisitor: false,
      text: $localize`Listo: limpieza el miércoles a las 9:00. Recuerda que es una demostración y no se reservó nada de verdad.`,
    },
  ] satisfies readonly RecordedDemoMessage[],
  form: {
    label: $localize`Tu mensaje`,
    hint: $localize`Hasta 500 caracteres. Sin datos personales.`,
    send: $localize`Enviar`,
    restart: $localize`Empezar otra conversación`,
  },
  nextStep: {
    text: $localize`Esto es el «Agente de citas»: responde por WhatsApp o en el chat de tu web, con los datos y el calendario de tu negocio.`,
    link: $localize`Ver el paquete y su precio`,
  },
} as const;
