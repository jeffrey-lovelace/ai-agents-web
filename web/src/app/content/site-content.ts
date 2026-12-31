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
  brandName: 'Agentes a medida',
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
      name: $localize`Inicio`,
      title: $localize`Agentes de IA para WhatsApp, citas y facturas`,
      description: $localize`Para negocios pequeños: un agente de IA que responde tu WhatsApp, agenda citas o pasa facturas a una planilla. Desde USD ${LOWEST_PRICE}:price:, con soporte mensual aparte.`,
      heading: $localize`Un agente que responde tu WhatsApp, agenda citas o pasa facturas a una planilla`,
      intro: $localize`Un agente es un programa con IA que hace una tarea por ti. Eliges una de las tres, lo configuramos con la información de tu negocio y queda funcionando.`,
    },
    services: {
      name: $localize`Qué hacemos`,
      title: $localize`Qué hace cada agente: WhatsApp, citas y facturas`,
      description: $localize`Un agente responde consultas por WhatsApp o en tu web, otro agenda citas en Google Calendar u Outlook y otro pasa facturas a una planilla. Qué no hace cada uno.`,
      heading: $localize`Tres tareas que un agente hace por ti`,
      intro: $localize`Un agente es un programa con IA que hace una tarea con la información de tu negocio. Eliges una.`,
    },
    demos: {
      name: $localize`Demos`,
      title: $localize`Demo en vivo: agente de IA que agenda citas`,
      description: $localize`Prueba en vivo, sin registrarte, un agente de IA que responde consultas y agenda citas para una clínica dental de ejemplo.`,
      heading: $localize`Pruébalo antes de decidir`,
      intro: $localize`Escríbele a un agente de ejemplo, sin registrarte. La prueba de lectura de documentos está en preparación.`,
    },
    pricing: {
      name: $localize`Precios`,
      title: $localize`Precios de agentes de IA: WhatsApp, citas y facturas`,
      description: $localize`Cuánto cuesta un agente de IA: desde USD ${LOWEST_PRICE}:price: una vez y USD ${SUPPORT_PRICE}:monthly: al mes desde el segundo, más el uso de IA y WhatsApp. Qué incluye y cuánto tarda.`,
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
      name: $localize`Qué paquete me sirve`,
      title: $localize`Qué tarea de tu negocio automatizar con IA`,
      description: $localize`Cuatro preguntas para saber si un agente de IA puede hacer tu tarea repetitiva: responder consultas, agendar citas o pasar facturas a una planilla.`,
      heading: $localize`¿Cuál me sirve?`,
      intro: $localize`Piensa en una tarea que se repite y responde cuatro preguntas. Ves el resultado al momento y no guardamos tus respuestas.`,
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
        name: $localize`Nos das tus datos`,
        detail: $localize`Te enviamos un formulario para la información de tu negocio.`,
      },
      {
        name: $localize`Lo pruebas`,
        detail: $localize`Lo usas con casos reales y tienes ${CHANGE_ROUNDS}:rounds: rondas de cambios.`,
      },
      {
        name: $localize`Queda funcionando`,
        detail: $localize`El agente empieza a trabajar y te acompañamos en el arranque.`,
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
};
