import { DOCUMENT_FIELDS_LIMIT, MONTHLY_SUPPORT, PackageId } from '../core/pricing/package-catalog';
import { ANSWER_TIME } from './answer-time';

/** The texts that only the home page shows. The rest of its words are in `site-content.ts`. */
export const HOME_CONTENT = {
  hero: {
    /** Part of the first heading: what is sold, before the line of the story. */
    kicker: $localize`Agentes de IA para negocios pequeños`,
    demoLink: $localize`Probar el agente`,
    pricesLink: $localize`Ver precios`,
    lowestPrice: (price: string, monthly: string) =>
      $localize`Paquetes desde ${price}:price:, en dos mitades, más ${monthly}:monthly: al mes para que siga funcionando. El primer mes está incluido.`,
    examples: $localize`Ejemplos`,
    answerNote: $localize`Te respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
  },
  /** One act of the story for each package: what happens, what the agent does and its example. */
  acts: {
    enquiry: {
      heading: $localize`Un cliente pregunta a las 10 de la noche.`,
      text: $localize`Tu agente responde al momento, por WhatsApp o en tu web, con tus precios y horarios. Si no sabe, lo dice e indica a quién de tu equipo acudir y cómo.`,
      example: $localize`Ejemplo de una clínica inventada.`,
    },
    appointment: {
      heading: $localize`Alguien quiere una cita.`,
      text: $localize`Además de responder, muestra tus horarios libres, reserva y confirma. La cita aparece en tu Google Calendar u Outlook.`,
      example: $localize`Agenda de ejemplo.`,
    },
    documents: {
      heading: $localize`Llega una factura.`,
      text: $localize`La guardas, en PDF o foto, en una carpeta de tu Google Drive o OneDrive. Hasta ${DOCUMENT_FIELDS_LIMIT}:fields: datos que elijas, como proveedor y total, quedan en tu planilla.`,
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
    heading: $localize`Qué pagas exactamente`,
    terms: [
      {
        when: $localize`El paquete:`,
        what: $localize`la mitad al empezar y la mitad en la entrega, cuando ya lo probaste. Con la segunda se activa el agente y empieza el mes incluido. Los pagos no son reembolsables.`,
      },
      {
        when: $localize`Cada mes, desde el segundo:`,
        what: $localize`USD ${MONTHLY_SUPPORT.priceMonthly}:price: para que siga encendido. Sin ese pago el agente se apaga; te avisamos ${MONTHLY_SUPPORT.stopNoticeDays}:days: días antes.`,
      },
      {
        when: $localize`Según el uso:`,
        what: $localize`la IA y los mensajes de WhatsApp, que pagas directo a esas empresas.`,
      },
    ],
    monthlyLink: $localize`Ver qué pagas cada mes`,
    conditionsLink: $localize`Ver condiciones`,
  },
};
