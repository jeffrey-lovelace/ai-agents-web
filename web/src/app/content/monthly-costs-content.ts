import { MonthlyCostsContent } from './site-content.model';

// Meta changes its rates often: update the text and checkedOn together, after reading the source again.
export const MONTHLY_COSTS_CONTENT: MonthlyCostsContent = {
  heading: 'Qué pagas cada mes y a quién',
  intro:
    'Son tres costos separados. Nosotros cobramos nuestro trabajo. Meta y el proveedor de IA cobran directamente a tu cuenta, sin pasar por nosotros.',
  labels: { payee: 'Quién cobra', changesWith: 'Qué lo cambia' },
  work: {
    name: 'Nuestro trabajo',
    payee: 'Nosotros, según la etapa que elijas. No incluimos ni revendemos los otros dos costos.',
    changesWith: 'El alcance del agente. Recibes por escrito un precio cerrado antes de empezar.',
    setup:
      'Nuestro trabajo incluye crear la cuenta de WhatsApp (Meta) y la cuenta de tu proveedor de IA a tu nombre, para que ellos te cobren directamente.',
  },
  messages: {
    name: 'Mensajes de WhatsApp',
    payee: 'Meta, desde tu cuenta de WhatsApp Business, con tu método de pago.',
    changesWith: 'Cuántas respuestas envía el agente cada mes.',
    details: [
      'Los mensajes que escribe tu cliente son gratis.',
      'Cada número de WhatsApp de tu negocio tiene 1.000 mensajes de servicio gratis al mes. Las respuestas del agente que pasen de ese límite se cobran.',
      'Desde el 1 de octubre de 2026, los mensajes de utilidad dentro de la ventana de 24 horas también se cobran.',
      'Si la cuenta no tiene método de pago, Meta deja de entregar los mensajes de servicio una vez usados los gratuitos.',
    ],
    checkedOn: 'Revisado el 17 de diciembre de 2026.',
    source: {
      label: 'Tarifas oficiales de Meta para WhatsApp',
      url: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing',
    },
  },
  ai: {
    name: 'Uso de IA',
    payee: 'El proveedor de IA que elijas, directamente a tu cuenta.',
    changesWith: 'Cuántas conversaciones atiende el agente y las tarifas de ese proveedor.',
  },
  withoutWhatsApp: {
    question: '¿Y si no uso WhatsApp?',
    answer:
      'Entonces el costo de WhatsApp no aplica. Los otros dos costos siguen: nuestro trabajo y el uso de IA.',
  },
};
