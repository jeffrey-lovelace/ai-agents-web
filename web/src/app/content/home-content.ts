import { ANSWER_TIME } from './answer-time';

/** The texts that only the home page shows. The rest of its words are in `site-content.ts`. */
export const HOME_CONTENT = {
  hero: {
    pricesLink: $localize`Ver precios`,
    /** `price` is the lowest price of the published packages, already formatted. */
    pricesLine: (price: string) => $localize`Paquetes con precio fijo, desde ${price}:price:.`,
    answerNote: $localize`Respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
  },
  /** The recorded demo, shown on the home page. Its conversation is in `demo-chat-content.ts`. */
  preview: {
    business: $localize`Sonrisa Clara, clínica dental inventada`,
    /** The home leads with prices, free times and booking; the demo has its own suggestions. */
    bookingQuestion: $localize`Quiero una cita para una limpieza`,
    tryHeading: $localize`Pregúntale algo`,
    tryLink: $localize`Probar el agente en vivo`,
    tryNote: $localize`La pregunta queda escrita y la envías tú. Sin registrarte.`,
  },
  /** One piece of work for each service, drawn as an example. No real business, customer or figure. */
  work: {
    example: $localize`Ejemplo`,
    newOrder: $localize`Un pedido nuevo`,
    orderHandled: $localize`Pedido registrado y avisado`,
    orderSteps: [
      $localize`Anotado en tu planilla de pedidos`,
      $localize`Aviso interno enviado`,
      $localize`Sumado al reporte de la semana`,
    ],
    invoiceFile: $localize`factura.pdf`,
    supplierLabel: $localize`Proveedor`,
    dateLabel: $localize`Fecha`,
    totalLabel: $localize`Total`,
    supplier: $localize`Proveedor de ejemplo`,
    date: $localize`3 de diciembre`,
    total: $localize`USD 100`,
  },
  packages: {
    heading: $localize`Paquetes con precio fijo`,
    intro: $localize`Cada paquete tiene su precio, su alcance y su plazo por escrito, antes de que nos escribas.`,
    detailsLink: $localize`Ver detalle`,
    monthlyNote: $localize`Aparte del pago único, hay costos cada mes.`,
    monthlyLink: $localize`Ver qué pagas cada mes`,
  },
};
