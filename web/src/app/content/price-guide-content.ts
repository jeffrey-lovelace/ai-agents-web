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
    intro: $localize`Son precios que otras empresas publican, no los nuestros. De cada proveedor de América Latina tomamos el plan más barato con un agente de IA que ellos instalan, así que sus planes superiores quedan fuera. Tampoco contamos las plataformas de autoservicio, los proveedores que no dicen cuánto cuesta instalar, las implementaciones medianas, la lectura de documentos ni un asistente de reservas de PeoplePerHour, porque no pudimos confirmar su precio en dólares. Cada cifra tiene su fuente y la fecha en que se publicó o en que la leímos. Algunos precios no incluyen impuestos. Revisamos esta página cada trimestre.`,
    bands: {
      marketplaces: {
        name: $localize`Plataformas de freelancers`,
        summary: $localize`Una persona que vende un servicio cerrado, con entrega en pocos días.`,
      },
      latam: {
        name: $localize`Proveedores pequeños de América Latina`,
        summary: $localize`Empresas que instalan el agente por ti. Algunas no cobran la instalación y solo cobran una cuota cada mes.`,
      },
      agencies: {
        name: $localize`Agencias de EE. UU. y Europa`,
        summary: $localize`Proyectos a medida hechos por un equipo.`,
      },
    },
    count: {
      range: (offers, providers) =>
        $localize`Rango de ${offers}:offers: ofertas de ${providers}:providers: proveedores.`,
      few: (offers, providers) =>
        $localize`Solo lo que publican los ${providers}:providers: proveedores que encontramos (${offers}:offers: ofertas). No es un rango del mercado.`,
    },
    exchangeNote: (date) =>
      $localize`Los precios publicados en otras monedas están convertidos a dólares con el tipo de cambio del ${date}:date:, de`,
    figures: {
      fiverrSupport: $localize`Agente de soporte por WhatsApp. Lo mensual es el alojamiento.`,
      fiverrBooking: $localize`Bot de reservas de citas con IA`,
      heeyaAgency: $localize`Chatbot hecho por una agencia`,
      superduprCustom: $localize`Chatbot a medida, según el rango de mercado que publica SuperDupr`,
      superduprPackage: $localize`Paquete propio de SuperDupr: chatbot o agenda de citas`,
    },
    labels: {
      setup: $localize`Pago único`,
      monthly: $localize`Cada mes`,
      source: $localize`Fuente`,
      originalCurrency: $localize`Moneda original`,
      offers: (count) => $localize`Ver las ${count}:count: ofertas y sus fuentes`,
    },
    range: {
      between: (from, to) => $localize`entre ${from}:from: y ${to}:to:`,
      orMore: (from) => $localize`desde ${from}:from:`,
      betweenOrMore: (from, to) => $localize`entre ${from}:from: y ${to}:to:, o más`,
    },
    dateText: {
      published: (date) => $localize`publicado el ${date}:date:`,
      consulted: (date) => $localize`leído el ${date}:date:`,
      updated: (date) => $localize`actualizado el ${date}:date:`,
    },
    placement: {
      heading: $localize`Dónde quedan nuestros precios`,
      text: ({ enquiry, appointment, support }, { providers, belowEnquiry, belowAppointment }) =>
        $localize`Nuestros paquetes de chat cuestan ${enquiry}:enquiry: y ${appointment}:appointment:, y el soporte ${support}:support: al mes. De los ${providers}:providers: proveedores de América Latina que encontramos, ${belowEnquiry}:belowEnquiry: publican una instalación desde menos de ${enquiry}:enquiry: y ${belowAppointment}:belowAppointment: desde menos de ${appointment}:appointment:. No todos incluyen lo mismo.`,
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
