import { MONTHLY_SUPPORT } from '../core/pricing/package-catalog';
import { MonthlyCostsContent } from './site-content.model';

function changeHours(hours: number): string {
  return hours === 1
    ? $localize`Hasta ${hours}:hours: hora de cambios al mes`
    : $localize`Hasta ${hours}:hours: horas de cambios al mes`;
}

// Meta changes its rates often: update the text and checkedOn together, after reading the source again.
export const MONTHLY_COSTS_CONTENT: MonthlyCostsContent = {
  heading: $localize`Qué pagas cada mes y a quién`,
  intro: $localize`Son tres costos separados. Nosotros cobramos nuestro trabajo. Meta y el proveedor de IA cobran directamente a tu cuenta, sin pasar por nosotros.`,
  labels: { payee: $localize`Quién cobra`, changesWith: $localize`Qué lo cambia` },
  summary: {
    work: $localize`Cobramos nosotros`,
    messages: $localize`Cobra Meta`,
    ai: $localize`Cobra tu proveedor de IA`,
    more: $localize`Ver el detalle`,
  },
  work: {
    name: $localize`Nuestro trabajo: el soporte mensual`,
    payee: $localize`Nosotros. El paquete se paga en dos mitades: al empezar y en la entrega. El soporte mensual es un plan aparte: el primer mes viene incluido en cada paquete y puedes cancelarlo cuando quieras. No incluimos ni revendemos los otros dos costos.`,
    changesWith: $localize`Nada: el precio de cada paquete es cerrado y el soporte mensual tiene un precio fijo.`,
    support: {
      priceLabel: $localize`Precio del soporte`,
      price: $localize`USD ${MONTHLY_SUPPORT.priceMonthly}:price: al mes`,
      coversLabel: $localize`Qué cubre`,
      covers: [
        $localize`Mantener el agente encendido en nuestros servidores`,
        $localize`Vigilar que funcione`,
        $localize`Actualización de la información de tu negocio`,
        changeHours(MONTHLY_SUPPORT.includedChangeHours),
      ],
      withoutLabel: $localize`Si no lo contratas`,
      without: $localize`El agente deja de funcionar al terminar el mes incluido. Te avisamos ${MONTHLY_SUPPORT.stopNoticeDays}:days: días antes.`,
    },
    setup: $localize`Nuestro trabajo incluye crear la cuenta de WhatsApp (Meta) y la cuenta de tu proveedor de IA a tu nombre, para que ellos te cobren directamente.`,
  },
  messages: {
    name: $localize`Mensajes de WhatsApp`,
    payee: $localize`Meta, desde tu cuenta de WhatsApp Business, con tu método de pago.`,
    changesWith: $localize`Cuántas respuestas envía el agente cada mes.`,
    details: [
      $localize`Los mensajes que escribe tu cliente son gratis.`,
      $localize`Cada número de WhatsApp de tu negocio tiene 1.000 mensajes de servicio gratis al mes. Las respuestas del agente que pasen de ese límite se cobran.`,
      $localize`Desde el 1 de octubre de 2026, los mensajes de utilidad dentro de la ventana de 24 horas también se cobran.`,
      $localize`Si la cuenta no tiene método de pago, Meta deja de entregar los mensajes de servicio una vez usados los gratuitos.`,
    ],
    checkedOn: $localize`Revisado el 17 de diciembre de 2026.`,
    source: {
      label: $localize`Tarifas oficiales de Meta para WhatsApp`,
      url: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing',
    },
  },
  ai: {
    name: $localize`Uso de IA`,
    payee: $localize`El proveedor de IA que elijas, directamente a tu cuenta.`,
    changesWith: $localize`Cuántas conversaciones atiende el agente y las tarifas de ese proveedor.`,
  },
  withoutWhatsApp: {
    question: $localize`¿Y si no uso WhatsApp?`,
    answer: $localize`Entonces el costo de WhatsApp no aplica. Los otros dos costos siguen: nuestro trabajo y el uso de IA.`,
  },
};
