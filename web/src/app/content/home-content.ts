import { ANSWER_TIME } from './answer-time';

/** The texts that only the home page shows. The rest of its words are in `site-content.ts`. */
export const HOME_CONTENT = {
  hero: {
    pricesLink: $localize`Ver precios`,
    /** `price` is the lowest price of the published packages, already formatted. */
    pricesLine: (price: string) => $localize`Paquetes con precio fijo, desde ${price}:price:.`,
    answerNote: $localize`Respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
  },
  /** An invented conversation: no real business, name or customer. */
  chat: {
    label: $localize`Ejemplo de una conversación entre un cliente y un agente de citas`,
    badge: $localize`Ejemplo`,
    business: $localize`Tu negocio`,
    customerLabel: $localize`Cliente`,
    agentLabel: $localize`Agente`,
    customerAsks: $localize`Hola, ¿tienen una cita libre para mañana?`,
    agentOffers: $localize`Sí, tengo estos horarios libres mañana. ¿Cuál te queda mejor?`,
    firstSlot: $localize`10:00`,
    secondSlot: $localize`16:30`,
    customerChooses: $localize`A las 16:30, gracias.`,
    agentConfirms: $localize`Listo, tu cita quedó agendada para mañana a las 16:30.`,
  },
  packages: {
    heading: $localize`Paquetes con precio fijo`,
    intro: $localize`Cada paquete tiene su precio, su alcance y su plazo por escrito, antes de que nos escribas.`,
    detailsLink: $localize`Ver detalle`,
  },
};
