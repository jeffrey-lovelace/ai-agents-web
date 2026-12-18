import {
  CHANGE_ROUNDS,
  DEFECT_REPORT_DAYS,
  MONTHLY_SUPPORT,
  ONBOARDING_FORM_DAYS,
  PackageId,
  REFUND_AFTER_WORK_STARTS_PERCENT,
} from '../core/pricing/package-catalog';
import { PackageText, PackagesContent } from './site-content.model';

const SUPPORT_PRICE = MONTHLY_SUPPORT.priceMonthly;
const supportCost = $localize`Soporte mensual: ${SUPPORT_PRICE}:price: USD al mes, se paga a nosotros, es opcional y el primer mes ya está incluido.`;
const metaCost = $localize`Mensajes de WhatsApp: los cobra Meta directamente a tu cuenta.`;
const aiCost = $localize`Uso de IA: lo cobra tu proveedor de IA directamente a tu cuenta.`;

/** The words of each package. Its numbers are in `package-catalog.ts`. */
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
      $localize`Pagos`,
      $localize`Conexión con sistemas de ventas`,
      $localize`Otros canales`,
      $localize`Otros idiomas`,
    ],
    provides: [
      $localize`La información de tu negocio`,
      $localize`Un número disponible para WhatsApp`,
      $localize`Un método de pago en Meta y en el proveedor de IA`,
    ],
    monthlyCosts: [supportCost, metaCost, aiCost],
  },
  appointment: {
    name: $localize`Agente de citas`,
    summary: $localize`Responde consultas, propone horarios libres, reserva y confirma la cita.`,
    includes: [
      $localize`Todo lo del agente de consultas`,
      $localize`Un canal y un calendario (Google u Outlook)`,
      $localize`Hasta 5 servicios`,
    ],
    excludes: [
      $localize`Pagos`,
      $localize`Campañas de recordatorios`,
      $localize`Varios calendarios o sucursales`,
    ],
    provides: [
      $localize`La información de tu negocio`,
      $localize`Un número disponible para WhatsApp`,
      $localize`Acceso a tu calendario por invitación`,
      $localize`Un método de pago en Meta y en el proveedor de IA`,
    ],
    monthlyCosts: [supportCost, metaCost, aiCost],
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
      $localize`20 documentos de muestra`,
      $localize`La planilla de destino`,
      $localize`Un método de pago en el proveedor de IA`,
    ],
    monthlyCosts: [supportCost, aiCost],
  },
};

export const PACKAGES_CONTENT: PackagesContent = {
  labels: {
    price: $localize`Precio`,
    oneTime: $localize`pago único`,
    includes: $localize`Qué incluye`,
    excludes: $localize`Qué no incluye`,
    provides: $localize`Qué aportas tú`,
    delivery: $localize`Plazo de entrega`,
    rounds: $localize`Rondas de cambios`,
    monthly: $localize`Qué cuesta cada mes`,
    refund: $localize`Reembolso`,
  },
  deliveryText: (days) =>
    $localize`${days}:days: días hábiles, contados desde que recibimos tu formulario de incorporación completo.`,
  roundsText: $localize`${CHANGE_ROUNDS}:rounds: rondas de cambios dentro del alcance. Después tienes ${DEFECT_REPORT_DAYS}:days: días para avisarnos de defectos. Si no avisas, la entrega se da por aceptada.`,
  refund: [
    $localize`Reembolso completo hasta que empecemos el trabajo, o si no podemos entregar lo prometido.`,
    $localize`${REFUND_AFTER_WORK_STARTS_PERCENT}:percent:% si cancelas después de empezar y antes de la primera entrega.`,
    $localize`Sin reembolso después de aceptar la entrega.`,
    $localize`Si no recibimos el formulario de incorporación en ${ONBOARDING_FORM_DAYS}:days: días, cancelamos el pedido con reembolso completo.`,
  ],
  payment: $localize`Un solo precio en dólares (USD) para todos los clientes. Si pagas por BNB, pagas el mismo monto en bolivianos al tipo de cambio oficial del BCB del día del pago.`,
  unavailable: $localize`Precio por definir`,
  outsideScope: {
    heading: $localize`¿Tu tarea no encaja en un paquete?`,
    text: $localize`Escríbenos por el formulario. Te respondemos por escrito con el paquete que encaja o con un «no hacemos esto». No hacemos presupuestos a medida.`,
  },
  support: {
    heading: $localize`Soporte mensual`,
    intro: $localize`Es un plan aparte. El primer mes viene incluido en cada paquete y puedes cancelarlo cuando quieras.`,
    priceLabel: $localize`Precio`,
    priceText: $localize`${SUPPORT_PRICE}:price: USD al mes`,
    coversLabel: $localize`Qué cubre`,
    covers: [
      $localize`Alojamiento del agente`,
      $localize`Monitoreo`,
      $localize`Actualización de la información de tu negocio`,
      $localize`Hasta ${MONTHLY_SUPPORT.includedChangeHours}:hours: hora de cambios al mes`,
    ],
    withoutLabel: $localize`Si no lo contratas`,
    without: $localize`El agente deja de funcionar al terminar el mes incluido. Te avisamos ${MONTHLY_SUPPORT.stopNoticeDays}:days: días antes.`,
  },
};
