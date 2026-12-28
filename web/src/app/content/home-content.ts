import { MONTHLY_SUPPORT, PackageId } from '../core/pricing/package-catalog';
import { ANSWER_TIME } from './answer-time';

/** The texts that only the home page shows. The rest of its words are in `site-content.ts`. */
export const HOME_CONTENT = {
  hero: {
    /** Part of the first heading: what is sold, before the line of the story. */
    kicker: $localize`Agentes de IA a la medida de tu empresa`,
    demoLink: $localize`Probar el agente`,
    pricesLink: $localize`Ver precios`,
    lowestPrice: (price: string) => $localize`Paquetes desde ${price}:price:, pago único.`,
    examples: $localize`Ejemplos`,
    answerNote: $localize`Te respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
  },
  /** One act of the story for each package: what happens, what the agent does and its example. */
  acts: {
    enquiry: {
      heading: $localize`Te preguntan. Tu agente responde.`,
      text: $localize`Contesta con la información de tu negocio y pasa a una persona cuando no sabe.`,
      example: $localize`Conversación de ejemplo con una clínica inventada.`,
    },
    appointment: {
      heading: $localize`Piden hora. La cita queda en tu agenda.`,
      text: $localize`Propone horarios libres, reserva y confirma en tu calendario de Google u Outlook.`,
      example: $localize`Agenda de ejemplo.`,
    },
    documents: {
      heading: $localize`Llega una factura. Los datos caen en tu planilla.`,
      text: $localize`Lee un tipo de documento, hasta 15 campos, y los deja en Google Sheets o Excel en línea.`,
      example: $localize`Factura de ejemplo.`,
    },
  } satisfies Record<PackageId, { heading: string; text: string; example: string }>,
  /** The question that an act offers to ask the live demo. */
  bookingQuestion: $localize`Quiero una cita para una limpieza`,
  /** What is printed on the pieces of the scene. A `|` breaks the line. */
  scene: {
    chat: [
      $localize`¿Cuánto cuesta una limpieza?`,
      $localize`35 dólares y dura|unos 45 minutos.`,
      $localize`¿Atienden el sábado?`,
      $localize`Sí, de 9:00 a 13:00.`,
    ],
    invoiceTitle: $localize`Factura`,
    pause: $localize`Pausar animación`,
    resume: $localize`Reanudar animación`,
  },
  /** The example invoice. No real business, customer or figure. */
  invoice: {
    supplierLabel: $localize`Proveedor`,
    dateLabel: $localize`Fecha`,
    totalLabel: $localize`Total`,
    supplier: $localize`Proveedor de ejemplo`,
    date: $localize`3 de diciembre`,
    total: $localize`USD 100`,
  },
  prices: {
    heading: $localize`Precio fijo, por escrito`,
    terms: [
      {
        when: $localize`Una sola vez:`,
        what: $localize`el precio del paquete. Los pagos no son reembolsables.`,
      },
      {
        when: $localize`Cada mes:`,
        what: $localize`soporte de ${MONTHLY_SUPPORT.priceMonthly}:price: USD, con el primer mes incluido. Sin soporte, el agente deja de funcionar al terminar ese mes; te avisamos ${MONTHLY_SUPPORT.stopNoticeDays}:days: días antes.`,
      },
      {
        when: $localize`Desde tu cuenta:`,
        what: $localize`la IA, a tu proveedor, y los mensajes de WhatsApp, a Meta.`,
      },
    ],
    monthlyLink: $localize`Ver qué pagas cada mes`,
    conditionsLink: $localize`Ver condiciones`,
  },
};
