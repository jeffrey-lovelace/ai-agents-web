import { PriceGuideContent } from './site-content.model';

/** The words of the price guide. Its figures are in `core/pricing/`, and the page formats them. */
export const PRICE_GUIDE_CONTENT: PriceGuideContent = {
  updatedLabel: (date) => $localize`Actualizado el ${date}:date:`,
  ours: {
    heading: $localize`Lo que cobramos nosotros`,
    intro: $localize`Pagas una sola vez por el paquete. El precio es cerrado y es el mismo para todos los clientes.`,
    supportNote: (support) =>
      $localize`El soporte mensual es un plan aparte: ${support}:support: al mes, y el primer mes viene incluido en cada paquete.`,
  },
  market: {
    heading: $localize`Lo que cobra el mercado`,
    intro: $localize`Son precios que otras empresas publican, no los nuestros. Elegimos ofertas parecidas a nuestros paquetes de chat. Quedan fuera los agentes con pagos o varios canales, las implementaciones medianas, las plataformas y los productos por suscripción, la lectura de documentos y un asistente de reservas de PeoplePerHour, porque no pudimos confirmar su precio en dólares. Cada cifra tiene su fuente y la fecha en que se publicó o en que la leímos. Los precios cambian, y revisamos esta página cada trimestre.`,
    bands: {
      marketplaces: {
        name: $localize`Plataformas de freelancers`,
        summary: $localize`Una persona que vende un servicio cerrado, con entrega en pocos días.`,
      },
      latam: {
        name: $localize`Proveedores pequeños de América Latina`,
        summary: $localize`Empresas que instalan el agente y cobran un mantenimiento cada mes.`,
      },
      agencies: {
        name: $localize`Agencias de EE. UU. y Europa`,
        summary: $localize`Proyectos a medida con un equipo, que suelen cobrar una cuota mensual.`,
      },
    },
    figures: {
      fiverrSupport: $localize`Agente de soporte por WhatsApp. Lo mensual es el alojamiento.`,
      fiverrBooking: $localize`Bot de reservas de citas con IA`,
      falcBasic: $localize`Bot básico: preguntas frecuentes y calificación simple`,
      falcCalendar: $localize`Agente con memoria, CRM y calendario`,
      heeyaAgency: $localize`Chatbot hecho por una agencia`,
      superduprCustom: $localize`Chatbot a medida, según el rango de mercado que publica SuperDupr`,
      superduprPackage: $localize`Paquete propio de SuperDupr: chatbot o agenda de citas`,
    },
    labels: {
      setup: $localize`Pago único`,
      monthly: $localize`Cada mes`,
      source: $localize`Fuente`,
    },
    range: {
      between: (from, to) => $localize`entre ${from}:from: y ${to}:to:`,
      orMore: (from) => $localize`desde ${from}:from:`,
    },
    dateText: {
      published: (date) => $localize`publicado el ${date}:date:`,
      consulted: (date) => $localize`leído el ${date}:date:`,
      updated: (date) => $localize`actualizado el ${date}:date:`,
    },
    placement: {
      heading: $localize`Dónde quedan nuestros precios`,
      text: ({ enquiry, appointment, support }) =>
        $localize`Nuestros paquetes de chat cuestan ${enquiry}:enquiry: y ${appointment}:appointment:, y el soporte ${support}:support: al mes. Los tres precios están dentro de lo que cobran los proveedores pequeños de América Latina.`,
    },
  },
  faq: {
    heading: $localize`Preguntas frecuentes`,
    price: ({ enquiry, appointment, support }) => ({
      question: $localize`¿Cuánto cuesta un agente de IA para WhatsApp?`,
      answer: $localize`Nuestro agente de consultas cuesta ${enquiry}:enquiry: y el de citas ${appointment}:appointment:, en un solo pago. Después, Meta cobra a tu cuenta los mensajes que pasen del límite gratuito y el proveedor de IA cobra lo que uses. Nuestro soporte mensual cuesta ${support}:support: al mes, y el primer mes viene incluido.`,
    }),
    others: [
      {
        question: $localize`¿Por qué los precios del mercado son tan distintos?`,
        answer: $localize`Porque cada oferta incluye cosas distintas: cuántos canales, cuánta información, si agenda citas o se conecta a un CRM, cuántos cambios y si cobra soporte cada mes. Antes de comparar, pregunta qué incluye cada precio.`,
      },
      {
        question: $localize`¿Qué pago además del paquete?`,
        answer: $localize`Cada mes hay tres costos: nuestro soporte mensual, los mensajes de WhatsApp y el uso de IA. Los dos últimos se pagan a Meta y a tu proveedor de IA, directamente desde tu cuenta. Los detalles y la fuente de Meta están en la sección de costos de cada mes, más arriba.`,
      },
      {
        question: $localize`¿Puedo tener el agente sin WhatsApp?`,
        answer: $localize`Sí. El agente de consultas también funciona como chat en tu sitio web. Entonces no hay costo de WhatsApp: pagas nuestro trabajo y el uso de IA.`,
      },
    ],
  },
  next: {
    heading: $localize`Elige un paquete o cuéntanos tu caso`,
    text: $localize`Si no sabes cuál te conviene, empieza por la guía de qué automatizar primero o escríbenos.`,
    packagesLabel: $localize`Ver los paquetes`,
  },
};
