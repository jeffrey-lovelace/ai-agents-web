import {
  CHANGE_ROUNDS,
  lowestPrice,
  MONTHLY_SUPPORT,
  PACKAGE_CATALOG,
} from '../core/pricing/package-catalog';
import { ANSWER_TIME } from './answer-time';
import { CONTACT_CONTENT } from './contact-content';
import { FIRST_TASK_CONTENT } from './first-task-content';
import { MONTHLY_COSTS_CONTENT } from './monthly-costs-content';
import { PACKAGES_CONTENT } from './packages-content';
import { PRICE_GUIDE_CONTENT } from './price-guide-content';
import { SiteContent } from './site-content.model';
import { SUPPORT_REPORT_CONTENT } from './support-report-content';

const LOWEST_PRICE = lowestPrice(PACKAGE_CATALOG);
const SUPPORT_PRICE = MONTHLY_SUPPORT.priceMonthly;

/**
 * Every text of the site, in Spanish. Edit it here, without touching the components, and update its
 * translations in src/locale in the same change.
 * The target niche is still open, so keep the examples valid for any small business.
 */
export const SITE_CONTENT: SiteContent = {
  // The brand name is not translated.
  brandName: 'MyAgentHere',
  navigation: [
    { label: $localize`Qué hacemos`, page: 'services' },
    { label: $localize`Demos`, page: 'demos' },
    { label: $localize`Precios`, page: 'pricing' },
  ],
  callToAction: {
    label: $localize`Escríbenos`,
    heading: $localize`Cuéntanos de tu negocio`,
    text: $localize`Te decimos si alguno de los tres te sirve, por correo y en ${ANSWER_TIME}:answerTime: como máximo.`,
  },
  languagePicker: {
    label: $localize`Idioma`,
    note: $localize`Guardamos tu elección en este navegador.`,
  },
  footer: {
    tagline: $localize`Agentes de IA para negocios pequeños: responden mensajes, agendan citas o pasan facturas a una planilla.`,
    privacy: $localize`Contamos las visitas y los pasos de forma anónima, sin cookies.`,
  },
  pages: {
    home: {
      title: $localize`Agentes de IA para WhatsApp, citas y facturas`,
      description: $localize`Para negocios pequeños: un agente de IA que responde tu WhatsApp, agenda citas o pasa facturas a una planilla. Desde USD ${LOWEST_PRICE}:price:, más USD ${SUPPORT_PRICE}:monthly: al mes desde el segundo.`,
      heading: $localize`Un agente que responde tu WhatsApp, agenda citas o pasa facturas a una planilla`,
      intro: $localize`Un agente es un programa con IA que hace una tarea por ti. Eliges una de las tres, lo configuramos con la información de tu negocio y queda funcionando.`,
    },
    services: {
      title: $localize`Qué hace cada agente: WhatsApp, citas y facturas`,
      description: $localize`Un agente responde consultas por WhatsApp o en tu web, otro agenda citas en Google Calendar u Outlook y otro pasa facturas a una planilla. Qué no hace cada uno.`,
      heading: $localize`Tres tareas que un agente hace por ti`,
      intro: $localize`Un agente es un programa con IA que hace una tarea con la información de tu negocio. Eliges una.`,
    },
    demos: {
      title: $localize`Demo en vivo: agente de IA que agenda citas`,
      description: $localize`Prueba en vivo, sin registrarte, un agente de IA que responde consultas y agenda citas para una clínica dental de ejemplo.`,
      heading: $localize`Pruébalo antes de decidir`,
      intro: $localize`Escríbele a un agente de ejemplo, sin registrarte. La prueba de lectura de documentos está en preparación.`,
    },
    pricing: {
      name: $localize`Precios`,
      title: $localize`Precios de agentes de IA: WhatsApp, citas y facturas`,
      description: $localize`Cuánto cuesta un agente de IA: paquetes desde USD ${LOWEST_PRICE}:price: y soporte de USD ${SUPPORT_PRICE}:monthly: al mes desde el segundo, más el uso de IA y WhatsApp. Qué incluye y cuánto tarda.`,
      heading: $localize`Precios claros, antes de que nos escribas`,
      intro: $localize`Tres paquetes, cada uno para una tarea, con su precio y su plazo.`,
    },
    contact: {
      name: $localize`Contacto`,
      title: $localize`Contacto: pregunta por tu agente de IA`,
      description: $localize`Cuéntanos de tu negocio y te decimos por correo si te sirve un agente de WhatsApp, de citas o de facturas. También para pedir ayuda con tu agente o tu factura.`,
      heading: $localize`Escríbenos`,
      intro: $localize`Cuéntanos de tu negocio y te decimos si alguno de los tres te sirve. Respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
    },
    firstTask: {
      title: $localize`Qué tarea de tu negocio puede hacer un agente de IA`,
      description: $localize`Cuatro preguntas para saber si un agente de IA puede hacer tu tarea repetitiva: responder consultas, agendar citas o pasar facturas a una planilla.`,
      heading: $localize`¿Cuál me sirve?`,
      intro: $localize`Piensa en una tarea que se repite y responde cuatro preguntas. Ves el resultado al momento y no guardamos tus respuestas.`,
    },
    privacy: {
      name: $localize`Privacidad`,
      title: $localize`Privacidad: qué datos usa este sitio`,
      description: $localize`Qué datos usan el formulario, la demo y el contador de visitas, dónde se guardan y cómo pedir que los borremos.`,
      heading: $localize`Privacidad`,
      intro: $localize`Qué pasa con lo que escribes en este sitio.`,
    },
    terms: {
      name: $localize`Términos de venta`,
      title: $localize`Términos de venta de los agentes de IA`,
      description: $localize`Precios, pagos en dos mitades, pruebas, soporte mensual y reembolsos de los tres paquetes de agentes de IA.`,
      heading: $localize`Términos de venta`,
      intro: $localize`Las condiciones de los tres paquetes y del soporte mensual.`,
    },
    priceGuide: {
      name: $localize`Guía de precios`,
      title: $localize`Cuánto cuesta un agente de IA para WhatsApp`,
      description: $localize`Precio de un agente de IA para WhatsApp: nuestros paquetes con su cuota mensual, los rangos del mercado y qué preguntar antes de pagar.`,
      heading: $localize`¿Cuánto cuesta un agente de\u00a0IA para\u00a0WhatsApp?`,
      intro: $localize`Nuestros precios primero, después lo que cobra el mercado.`,
    },
  },
  services: {
    enquiry: {
      icon: 'messages-square',
      day: $localize`A las 10 de la noche alguien pregunta cuánto cuesta un servicio y si atiendes el sábado. El agente responde al momento con tus datos.`,
      suits: $localize`Por ejemplo, peluquerías, tiendas o talleres.`,
      result: $localize`Respuestas por WhatsApp o en el chat de tu web. Con el soporte mensual recibes además un informe con las preguntas que no supo responder.`,
    },
    appointment: {
      icon: 'calendar-check',
      day: $localize`Un cliente pide hora mientras estás atendiendo. El agente le muestra los horarios libres, reserva y confirma.`,
      suits: $localize`Por ejemplo, clínicas dentales, peluquerías o talleres.`,
      result: $localize`La cita en tu Google Calendar u Outlook.`,
    },
    documents: {
      icon: 'file-text',
      day: $localize`Guardas la factura de un proveedor, en PDF o foto, en una carpeta compartida de tu Google Drive o OneDrive. Sus datos quedan en una fila de tu planilla para que los revises.`,
      suits: $localize`Por ejemplo, estudios contables o tiendas que reciben muchas facturas.`,
      result: $localize`Una fila por documento en Google Sheets o Excel en línea, hasta 500 documentos al mes.`,
    },
  },
  process: {
    heading: $localize`Cómo trabajamos`,
    intro: $localize`Cinco pasos, todo por escrito.`,
    steps: [
      {
        name: $localize`Nos escribes`,
        detail: $localize`Cuéntanos de tu negocio y qué tarea te quita tiempo.`,
      },
      {
        name: $localize`Te respondemos`,
        detail: $localize`Te decimos por escrito qué paquete te sirve y cuánto cuesta.`,
      },
      {
        name: $localize`Pagas la mitad y nos das tus datos`,
        detail: $localize`Te enviamos un formulario para la información de tu negocio.`,
      },
      {
        name: $localize`Lo pruebas`,
        detail: $localize`Te lo damos en modo de prueba, sin tus clientes. Tienes ${CHANGE_ROUNDS}:rounds: rondas de cambios.`,
      },
      {
        name: $localize`Queda funcionando`,
        detail: $localize`Cuando lo aceptas pagas la otra mitad. El agente se activa y empieza el mes incluido.`,
      },
    ],
  },
  firstTask: FIRST_TASK_CONTENT,
  demos: [
    {
      icon: 'file-text',
      name: $localize`Lectura de documentos`,
      summary: $localize`El agente lee una factura o un formulario y devuelve los datos ordenados.`,
      status: $localize`En preparación`,
    },
  ],
  pricing: {
    packages: PACKAGES_CONTENT,
    monthlyCosts: MONTHLY_COSTS_CONTENT,
    supportReport: SUPPORT_REPORT_CONTENT,
  },
  contact: CONTACT_CONTENT,
  priceGuide: PRICE_GUIDE_CONTENT,
};
