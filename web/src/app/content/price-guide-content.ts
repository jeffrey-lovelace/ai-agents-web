import { CHANGE_ROUNDS } from '../core/pricing/package-catalog';
import { PriceGuideContent } from './price-guide-content.model';

/** The words of the price guide. Its figures are in `core/pricing/`, and the page formats them. */
export const PRICE_GUIDE_CONTENT: PriceGuideContent = {
  updatedLabel: (date) => $localize`Actualizado el ${date}:date:`,
  ours: {
    heading: $localize`Nuestros precios`,
    priceNote: $localize`por el paquete`,
  },
  market: {
    heading: $localize`Lo que cobra el mercado`,
    intro: (date) =>
      $localize`Precios publicados por otras empresas, leídos el ${date}:date: en la web. No están todas.`,
    segments: {
      freelancers: $localize`Freelancers`,
      latam: $localize`Proveedores pequeños de América Latina`,
      agencies: $localize`Agencias de EE. UU. y Europa`,
    },
    installation: $localize`Instalar`,
    monthly: $localize`Cada mes`,
    offers: (count) =>
      count === 1
        ? $localize`Una sola oferta publicada: no es un rango del mercado.`
        : $localize`Sale de ${count}:count: ofertas publicadas.`,
    estimates: (count) =>
      $localize`De ellas, ${count}:count: son estimaciones del mercado que publica una empresa, no su precio.`,
    range: {
      between: (from, to) => $localize`entre ${from}:from: y ${to}:to:`,
      orMore: (from) => $localize`desde ${from}:from:`,
      betweenOrMore: (from, to) => $localize`entre ${from}:from: y ${to}:to:, o más`,
    },
    caveats: [
      $localize`No somos los más baratos: la mayoría de los proveedores pequeños que leímos publica una instalación desde menos que la nuestra, y algunos no la cobran.`,
      $localize`La mayoría de sus ofertas no dice quién paga el uso de IA.`,
      $localize`Menos de la mitad de sus ofertas dice que agenda citas.`,
      $localize`Algunos publican sus precios sin impuestos.`,
    ],
    exchangeNote: (date) =>
      $localize`Los precios en monedas locales están convertidos a dólares al cambio del ${date}:date:.`,
  },
  why: {
    heading: $localize`Por qué los precios cambian tanto`,
    items: [
      $localize`Cuántos canales atiende y cuánta información tiene que saber.`,
      $localize`Si solo responde o además agenda citas o se conecta con otros programas.`,
      $localize`Cuánto trabajo a medida y cuántos cambios entran en el precio.`,
      $localize`Si la cuota de cada mes incluye la IA o la pagas aparte.`,
    ],
  },
  ask: {
    heading: $localize`Qué preguntar antes de pagar`,
    items: [
      $localize`¿Cuánto pago para empezar y cuánto cada mes?`,
      $localize`¿Quién paga la IA y los mensajes de WhatsApp?`,
      $localize`¿A nombre de quién quedan las cuentas y el número?`,
      $localize`¿Qué pasa si dejo de pagar cada mes?`,
      $localize`¿Cuántos cambios entran en el precio?`,
      $localize`¿Devuelven el dinero? ¿En qué casos?`,
    ],
  },
  scope: {
    heading: $localize`Qué incluye el nuestro y qué no`,
    included: {
      heading: $localize`Incluye`,
      items: [
        $localize`Configurarlo con la información de tu negocio, conectarlo y probarlo contigo.`,
        $localize`${CHANGE_ROUNDS}:rounds: rondas de cambios dentro de lo acordado.`,
        $localize`Las cuentas a tu nombre y el primer mes funcionando.`,
      ],
    },
    excluded: {
      heading: $localize`No incluye`,
      items: [
        $localize`El uso de IA ni los mensajes de WhatsApp: se pagan desde tu cuenta.`,
        $localize`Trabajo fuera de los tres paquetes.`,
        $localize`Reembolsos: los pagos no son reembolsables.`,
      ],
    },
    stopNote: (support, noticeDays) =>
      $localize`Sin el pago de ${support}:support: al mes, el agente se apaga. Te avisamos ${noticeDays}:days: días antes y puedes cancelar cuando quieras.`,
  },
  faq: {
    heading: $localize`Preguntas frecuentes`,
    price: ({ enquiry, appointment, support }) => ({
      question: $localize`¿Cuánto cuesta un agente de IA para WhatsApp?`,
      answer: $localize`Con nosotros, el agente de consultas cuesta ${enquiry}:enquiry: y el de citas ${appointment}:appointment:, más ${support}:support: al mes desde el segundo. El paquete se paga en dos mitades, y el uso de IA y WhatsApp, aparte.`,
    }),
    others: [
      {
        question: $localize`¿Puedo tener el agente sin WhatsApp?`,
        answer: $localize`Sí. Los agentes de consultas y de citas funcionan en WhatsApp o el chat de tu web: eliges uno. Con el chat de tu web no hay cobro de WhatsApp.`,
      },
    ],
  },
  next: {
    packagesLabel: $localize`Ver los paquetes`,
    contactLabel: $localize`Escríbenos`,
  },
};
