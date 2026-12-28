import {
  CHANGE_ROUNDS,
  DEFECT_REPORT_DAYS,
  MONTHLY_SUPPORT,
  ONBOARDING_FORM_DAYS,
  PackageId,
} from '../core/pricing/package-catalog';
import { PackageText, PackagesContent } from './site-content.model';

const SUPPORT_PRICE = MONTHLY_SUPPORT.priceMonthly;

/** The words of each package. Its numbers are in `package-catalog.ts`. */
// Shared by both WhatsApp packages. Sources for each claim are in docs/context/business.md.
const WHATSAPP_NUMBER = $localize`Un número propio que pueda recibir un código de verificación por SMS o mensaje de voz`;
const META_BUSINESS_ACCOUNT = $localize`Los datos de tu negocio para crear contigo tu cuenta de Meta Business, a tu nombre: Meta puede pedir verificarlos, lo que puede tardar días`;
// The previous package already has a channel: said as a total, so that it is not read as a second one.
const APPOINTMENT_TOTAL = $localize`En total: un canal y un calendario (Google u Outlook)`;
const RUNNING_COSTS_PAYMENT = $localize`Un método de pago en Meta y en el proveedor de IA: Meta cobra algunos mensajes según sus tarifas vigentes`;

export const PACKAGE_TEXTS: Readonly<Record<PackageId, PackageText>> = {
  enquiry: {
    name: $localize`Agente de consultas`,
    summary: $localize`Responde las preguntas frecuentes con la información de tu negocio.`,
    includes: [
      $localize`Un canal: WhatsApp o chat en tu sitio web`,
      $localize`Información de tu negocio de hasta 20 páginas`,
      $localize`Traspaso a una persona cuando el agente no sabe`,
    ],
    excludes: [
      $localize`Cobrar a tus clientes por el chat`,
      $localize`Conexión con sistemas de ventas`,
      $localize`Otros canales`,
      $localize`Otros idiomas`,
    ],
    provides: [
      $localize`La información de tu negocio`,
      WHATSAPP_NUMBER,
      META_BUSINESS_ACCOUNT,
      RUNNING_COSTS_PAYMENT,
    ],
    usesWhatsApp: true,
  },
  appointment: {
    name: $localize`Agente de citas`,
    summary: $localize`Responde consultas, propone horarios libres, reserva y confirma la cita.`,
    includes: [
      $localize`Todo lo del agente de consultas`,
      APPOINTMENT_TOTAL,
      $localize`Hasta 5 servicios`,
    ],
    excludes: [
      $localize`Cobrar a tus clientes por el chat`,
      $localize`Campañas de recordatorios`,
      $localize`Varios calendarios o sucursales`,
    ],
    buildsOnPrevious: true,
    restated: [APPOINTMENT_TOTAL],
    provides: [
      $localize`La información de tu negocio`,
      WHATSAPP_NUMBER,
      META_BUSINESS_ACCOUNT,
      $localize`El calendario que ya usas (Google u Outlook), con acceso por invitación`,
      RUNNING_COSTS_PAYMENT,
    ],
    usesWhatsApp: true,
  },
  documents: {
    name: $localize`Lectura de documentos`,
    summary: $localize`Pasa los datos de un tipo de documento a una planilla.`,
    includes: [
      $localize`Un tipo de documento: facturas o un formulario`,
      $localize`Hasta 15 campos por documento`,
      $localize`Salida a Google Sheets o Excel en línea`,
      $localize`Hasta 500 documentos al mes`,
    ],
    excludes: [
      $localize`Escritura a mano`,
      $localize`Varios tipos de documento`,
      $localize`Sistemas de contabilidad`,
    ],
    provides: [
      $localize`20 documentos de muestra reales del tipo que quieres leer, sin datos que no puedas compartir`,
      $localize`La planilla de destino`,
      $localize`Un método de pago en el proveedor de IA`,
    ],
    usesWhatsApp: false,
  },
};

export const PACKAGES_CONTENT: PackagesContent = {
  labels: {
    price: $localize`Precio`,
    includes: $localize`Qué incluye`,
    delivery: $localize`Plazo de entrega`,
    payments: $localize`Pagos`,
    monthly: $localize`Cada mes`,
    excludes: $localize`Qué no incluye`,
    provides: $localize`Qué aportas tú`,
  },
  oneTime: $localize`pago único`,
  detailsSummary: $localize`Qué no incluye, qué aportas tú y qué pagas cada mes`,
  deliveryText: (days) => $localize`${days}:days: días hábiles desde el formulario completo`,
  sharedHeading: $localize`Igual en todos los paquetes`,
  money: [
    { when: $localize`Una sola vez`, what: $localize`El precio del paquete, a nosotros.` },
    {
      when: $localize`Cada mes`,
      what: $localize`Soporte de ${SUPPORT_PRICE}:price: USD al mes, a nosotros, con el primer mes incluido. Sin soporte, el agente deja de funcionar al terminar ese mes; te avisamos ${MONTHLY_SUPPORT.stopNoticeDays}:days: días antes.`,
    },
    {
      when: $localize`Cada mes, desde tu cuenta`,
      what: $localize`La IA, a tu proveedor. Si el agente usa WhatsApp, los mensajes a Meta.`,
    },
  ],
  roundsShort: $localize`${CHANGE_ROUNDS}:rounds: rondas de cambios`,
  nonRefundable: $localize`Los pagos no son reembolsables`,
  paymentTermsLink: $localize`Ver condiciones`,
  monthlyWithWhatsApp: $localize`Aparte del pago único: soporte de ${SUPPORT_PRICE}:price: USD al mes, a nosotros, con el primer mes incluido. WhatsApp se paga a Meta y la IA a tu proveedor, desde tu cuenta.`,
  monthlyWithoutWhatsApp: $localize`Aparte del pago único: soporte de ${SUPPORT_PRICE}:price: USD al mes, a nosotros, con el primer mes incluido. La IA se paga a tu proveedor, desde tu cuenta.`,
  monthlyLink: $localize`Ver qué pagas cada mes`,
  request: {
    label: $localize`Pedir este paquete`,
    message: (packageName) => $localize`Quiero pedir el paquete «${packageName}:name:».`,
  },
  payment: $localize`Un solo precio en dólares (USD) para todos los clientes, desde cualquier país. Te decimos cómo pagar al confirmar tu pedido.`,
  unavailable: $localize`Precio por definir`,
  terms: {
    heading: $localize`Pagos y cambios`,
    intro: $localize`Valen para los tres paquetes.`,
    changesLabel: $localize`Cambios`,
    changes: [
      $localize`El plazo de entrega cuenta desde que recibimos tu formulario de incorporación completo.`,
      $localize`${CHANGE_ROUNDS}:rounds: rondas de cambios dentro del alcance.`,
      $localize`Después tienes ${DEFECT_REPORT_DAYS}:days: días para avisarnos de defectos.`,
      $localize`Si no avisas, la entrega se da por aceptada.`,
    ],
    paymentsLabel: $localize`Pagos`,
    payments: [
      $localize`El trabajo empieza cuando aceptamos tu formulario de incorporación completo.`,
      $localize`Los pagos no son reembolsables.`,
      $localize`Si no recibimos el formulario de incorporación en ${ONBOARDING_FORM_DAYS}:days: días, cerramos el pedido. El pago no se devuelve.`,
    ],
  },
  outsideScope: {
    heading: $localize`¿Tu tarea no encaja en un paquete?`,
    text: $localize`Escríbenos por el formulario. Te respondemos por escrito con el paquete que encaja o con un «no hacemos esto». No hacemos presupuestos a medida.`,
    label: $localize`Escribir por el formulario`,
  },
};
