import { lowestPrice, MONTHLY_SUPPORT, PACKAGE_CATALOG } from '../core/pricing/package-catalog';
import { ANSWER_TIME } from './answer-time';
import { ContactContent } from './site-content.model';

const LOWEST = lowestPrice(PACKAGE_CATALOG) ?? 0;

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
        answer: $localize`Paquetes desde USD ${LOWEST}:price:, en dos mitades (al empezar y en la entrega), más USD ${MONTHLY_SUPPORT.priceMonthly}:monthly: al mes desde el segundo. El consumo de IA y WhatsApp se paga aparte, a esas empresas. El detalle está en la página de precios.`,
      },
      {
        question: $localize`¿Funciona con las herramientas que ya uso?`,
        answer: $localize`Con Google Calendar u Outlook (agente de citas) y con Google Sheets o Excel en línea (lectura de documentos). No se conecta a programas de ventas ni de contabilidad.`,
      },
      {
        question: $localize`¿Qué pongo en el mensaje?`,
        answer: $localize`A qué se dedica tu negocio, qué tarea te quita tiempo y quién la hace hoy. No incluyas contraseñas ni datos de tus clientes.`,
      },
      {
        question: $localize`¿Cómo pido ayuda con mi agente?`,
        answer: $localize`Con este mismo formulario: elige el motivo «Ayuda con mi agente» y cuéntanos qué pasó y cuándo. Respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
      },
    ],
  },
};
