import {
  CHANGE_ROUNDS,
  DEFECT_REPORT_DAYS,
  DOCUMENT_FIELDS_LIMIT,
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
// The previous package already has WhatsApp or the web chat: said as a total, so that it is not read as a second one.
const APPOINTMENT_TOTAL = $localize`En total: WhatsApp o el chat de tu web (uno) y un calendario (Google u Outlook)`;
const RUNNING_COSTS_PAYMENT = $localize`Un método de pago en Meta y en el proveedor de IA: Meta cobra algunos mensajes según sus tarifas vigentes`;

export const PACKAGE_TEXTS: Readonly<Record<PackageId, PackageText>> = {
  enquiry: {
    name: $localize`Agente de consultas`,
    summary: $localize`Responde las preguntas frecuentes con la información de tu negocio.`,
    includes: [
      $localize`WhatsApp o el chat de tu web: eliges uno`,
      $localize`Información de tu negocio de hasta 20 páginas`,
      $localize`Si no sabe, lo dice e indica a quién de tu equipo acudir y cómo`,
    ],
    excludes: [
      $localize`Cobrar a tus clientes por el chat`,
      $localize`Conectarse con tu programa de ventas`,
      $localize`Responder por otros medios además del que elijas`,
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
      $localize`Mover o cancelar citas: el agente dice a quién contactar`,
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
      $localize`Hasta ${DOCUMENT_FIELDS_LIMIT}:fields: campos por documento`,
      $localize`Los datos quedan en Google Sheets o Excel en línea`,
      $localize`Hasta 500 documentos al mes`,
    ],
    excludes: [
      $localize`Escritura a mano`,
      $localize`Varios tipos de documento`,
      $localize`Conectarse con tu programa de contabilidad`,
    ],
    provides: [
      $localize`20 documentos de muestra reales del tipo que quieres leer, sin datos que no puedas compartir`,
      $localize`La planilla de destino`,
      $localize`Acceso por invitación a una carpeta compartida de tu Google Drive o OneDrive, donde guardas cada documento (PDF o foto)`,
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
  oneTime: $localize`en dos mitades`,
  halves: (half) => $localize`${half}:half: al empezar y ${half}:half: en la entrega`,
  detailsSummary: $localize`Qué no incluye, qué aportas tú y qué pagas cada mes`,
  deliveryText: (days) => $localize`${days}:days: días hábiles desde el formulario completo`,
  paysFor: $localize`Incluye: configurarlo, conectarlo, probarlo contigo y el primer mes funcionando.`,
  monthlyExtra: (monthly) => $localize`más ${monthly}:monthly: al mes desde el segundo`,
  pay: {
    heading: $localize`Qué pagas exactamente`,
    // Before the prices, in three short lines: the whole explanation comes after them.
    short: [
      {
        when: $localize`El paquete:`,
        what: $localize`a nosotros, la mitad al empezar y la mitad en la entrega.`,
      },
      {
        when: $localize`Cada mes, desde el segundo:`,
        what: $localize`USD ${SUPPORT_PRICE}:price:. Sin ese pago el agente se apaga.`,
      },
      { when: $localize`Según el uso:`, what: $localize`la IA y WhatsApp, a esas empresas.` },
    ],
    once: {
      title: $localize`El paquete`,
      what: $localize`A nosotros, en dos mitades: al empezar y en la entrega, cuando ya lo probaste. El agente se activa cuando recibimos la segunda mitad. Por ese dinero:`,
      items: [
        $localize`Lo configuramos con la información de tu negocio`,
        $localize`Creamos contigo las cuentas, a tu nombre`,
        $localize`Lo conectamos a tu WhatsApp o tu web, tu calendario o tu planilla`,
        $localize`Lo probamos contigo, con ${CHANGE_ROUNDS}:rounds: rondas de cambios`,
        $localize`El primer mes funcionando`,
      ],
    },
    monthly: {
      title: $localize`Cada mes, desde el segundo`,
      what: $localize`USD ${SUPPORT_PRICE}:price: a nosotros para que siga encendido: lo mantenemos en nuestros servidores, vigilamos que funcione, actualizamos tu información y hacemos hasta ${MONTHLY_SUPPORT.includedChangeHours}:hours: hora de cambios. Sin este pago el agente se apaga; te avisamos ${MONTHLY_SUPPORT.stopNoticeDays}:days: días antes. Puedes cancelar cuando quieras.`,
    },
    usage: {
      title: $localize`Según el uso, directo a otras empresas`,
      what: $localize`La empresa de IA y, si usas WhatsApp, Meta cobran en tu cuenta lo que consumes. En WhatsApp, los mensajes de tu cliente son gratis y cada número tiene 1.000 respuestas gratis al mes.`,
    },
    firstYear: {
      label: $localize`Primer año:`,
      sum: (price, months, monthly) =>
        $localize`${price}:price: del paquete + ${months}:months: meses de ${monthly}:monthly:`,
      usage: $localize`más el consumo de IA`,
      usageWithWhatsApp: $localize`más el consumo de IA y WhatsApp`,
    },
  },
  roundsShort: $localize`${CHANGE_ROUNDS}:rounds: rondas de cambios`,
  nonRefundable: $localize`Los pagos no son reembolsables`,
  paymentTermsLink: $localize`Ver condiciones`,
  monthlyWithWhatsApp: $localize`Aparte del paquete: soporte de USD ${SUPPORT_PRICE}:price: al mes, a nosotros, con el primer mes incluido. WhatsApp se paga a Meta y la IA a tu proveedor, desde tu cuenta.`,
  monthlyWithoutWhatsApp: $localize`Aparte del paquete: soporte de USD ${SUPPORT_PRICE}:price: al mes, a nosotros, con el primer mes incluido. La IA se paga a tu proveedor, desde tu cuenta.`,
  monthlyLink: $localize`Ver qué pagas cada mes`,
  request: {
    label: $localize`Pedir este paquete`,
    message: (packageName) => $localize`Quiero pedir el paquete «${packageName}:name:».`,
  },
  payment: $localize`Un solo precio en dólares (USD) para todos los clientes, desde cualquier país. Te decimos cómo pagar al confirmar tu pedido.`,
  marketGuideLink: $localize`Compara con los precios del mercado`,
  unavailable: $localize`Precio por definir`,
  terms: {
    heading: $localize`Pagos y cambios`,
    intro: $localize`Valen para los tres paquetes.`,
    changesLabel: $localize`Cambios`,
    changes: [
      $localize`El formulario es donde nos das la información de tu negocio.`,
      $localize`El plazo de entrega cuenta desde que lo recibimos completo.`,
      $localize`${CHANGE_ROUNDS}:rounds: rondas de cambios sobre lo que incluye tu paquete.`,
      $localize`Antes de activarlo lo pruebas. Tienes ${DEFECT_REPORT_DAYS}:days: días para avisarnos de defectos.`,
      $localize`Si no avisas, la entrega se da por aceptada.`,
    ],
    paymentsLabel: $localize`Pagos`,
    payments: [
      $localize`Pagas la primera mitad al confirmar tu pedido.`,
      $localize`Pagas la segunda mitad en la entrega: cuando aceptas la prueba o pasan ${DEFECT_REPORT_DAYS}:days: días sin que nos avises de defectos.`,
      $localize`El agente se activa cuando recibimos la segunda mitad. Ahí empieza el primer mes incluido.`,
      $localize`El trabajo empieza cuando aceptamos tu formulario completo.`,
      $localize`Los pagos no son reembolsables.`,
      $localize`Si no recibimos el formulario en ${ONBOARDING_FORM_DAYS}:days: días, cerramos el pedido. Lo pagado no se devuelve.`,
    ],
  },
  outsideScope: {
    heading: $localize`¿Tu tarea no está en los paquetes?`,
    text: $localize`Escríbenos por el formulario. Te respondemos por escrito con el paquete que te sirve o con un «no hacemos esto». Solo vendemos estos tres paquetes.`,
    label: $localize`Escribir por el formulario`,
  },
};
