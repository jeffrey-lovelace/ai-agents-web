import { PriceGuideContent } from './price-guide-content.model';

/** The words of the price guide. Its figures are in `core/pricing/`, and the page formats them. */
export const PRICE_GUIDE_CONTENT: PriceGuideContent = {
  updatedLabel: (date) => $localize`Actualizado el ${date}:date:`,
  ours: {
    heading: $localize`Lo que cobramos nosotros`,
    intro: $localize`El paquete se paga una sola vez. Desde el segundo mes pagas además una cuota mensual para que el agente siga encendido.`,
    stopNote: (support, noticeDays) =>
      $localize`Sin el pago de ${support}:support: al mes, el agente se apaga. Te avisamos ${noticeDays}:days: días antes y puedes cancelar cuando quieras.`,
    pricingLabel: $localize`Ver qué incluye cada paquete`,
  },
  market: {
    heading: $localize`Lo que cobra el mercado`,
    intro: $localize`Son precios que publican otras empresas, no los nuestros. De cada proveedor de América Latina tomamos el plan más barato con un agente de IA que ellos instalan y el más barato que agenda citas. Dejamos fuera a quien no dice cuánto cuesta instalar o en qué país está, y las herramientas que configuras tú. Cada precio lleva su fuente y su fecha. No están todos los proveedores: los encontramos buscando en la web. Revisamos esta página cada tres meses.`,
    bands: {
      marketplaces: {
        name: $localize`Plataformas de freelancers`,
        summary: $localize`Una persona que vende un servicio cerrado, con entrega en pocos días.`,
      },
      latam: {
        name: $localize`Proveedores pequeños de América Latina`,
        summary: $localize`Empresas que instalan el agente por ti. Algunas no cobran la instalación y otras no cobran una cuota cada mes.`,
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
        providers === 1
          ? $localize`Solo lo que publica el único proveedor que encontramos. No es un rango del mercado.`
          : $localize`Solo lo que publican los ${providers}:providers: proveedores que encontramos (${offers}:offers: ofertas). No es un rango del mercado.`,
    },
    exchangeNote: (date) =>
      $localize`Los precios publicados en otras monedas están convertidos a dólares con el tipo de cambio del ${date}:date:, de`,
    figures: {
      fiverrSupport: $localize`Agente de soporte por WhatsApp. Lo mensual es el alojamiento.`,
      heeyaAgency: $localize`Chatbot hecho por una agencia`,
      superduprCustom: $localize`Chatbot a medida, según el rango de mercado que publica SuperDupr`,
      superduprPackage: $localize`Paquete propio de SuperDupr: chatbot o agenda de citas`,
    },
    labels: {
      setup: $localize`Pago único`,
      monthly: $localize`Cada mes`,
      source: $localize`Fuente`,
      offers: (count) =>
        count === 1
          ? $localize`Ver la oferta y su fuente`
          : $localize`Ver las ${count}:count: ofertas y sus fuentes`,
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
    published: (amounts) => $localize`Publicado: ${amounts}:amounts:`,
    notes: {
      optional: $localize`La cuota mensual es opcional y no está en los totales.`,
      freeMonths: (months) => $localize`Sin cuota mensual los primeros ${months}:months: meses.`,
      term: (months) =>
        $localize`La instalación se paga con un anticipo y ${months}:months: cuotas mensuales, que terminan ahí.`,
      totalUnclear: $localize`Su página no dice si se pagan las dos cifras, así que no calculamos el total.`,
    },
  },
  totals: {
    heading: $localize`Lo que pagas en total, comparado`,
    method: (supportFromMonth) =>
      $localize`Sumamos lo que se paga al empezar y la cuota más baja de cada mes en que se paga. Un total que dice «desde» parte de un precio publicado como mínimo o como rango, así que puede costar más. En nuestro caso sumamos el paquete y el pago mensual desde el mes ${supportFromMonth}:month:. Los cargos de Meta quedan fuera para todos, y también el uso de IA que se paga aparte. Cuando una cuota ya incluye la IA, no se puede separar. El agente de citas solo se compara con ofertas cuya página incluye agendar citas. Solo aparecen los proveedores de América Latina que publican lo necesario para calcularlo, y no todas las ofertas incluyen lo mismo. No sumamos impuestos: algunos proveedores publican sus precios sin IVA o IGV y habría que agregarlos. Para contar quién cuesta menos o más, cada proveedor cuenta una vez, por su oferta más barata en cada plazo.`,
    from: (amount) => $localize`desde ${amount}:amount:`,
    us: $localize`Nosotros`,
    provider: $localize`Proveedor`,
    caption: (packageName) =>
      $localize`${packageName}:name:: total en USD según los meses de uso, ordenado por el de 12 meses`,
    months: (months) => $localize`${months}:months: meses`,
    ai: {
      included: $localize`IA incluida en la cuota.`,
      separate: $localize`IA aparte.`,
      unstated: $localize`No dice quién paga la IA.`,
    },
    installDearer: (providers, below, price) =>
      $localize`Instalar con nosotros cuesta más que con la mayoría: ${below}:below: de ${providers}:providers: proveedores publican una instalación desde menos de ${price}:price:.`,
    installOther: (providers, below, price) =>
      $localize`${below}:below: de ${providers}:providers: proveedores publican una instalación desde menos de ${price}:price:.`,
    summary: (months, ours, { providers, cheaper, startingCheaper, dearer }) =>
      $localize`A los ${months}:months: meses pagas ${ours}:ours: con nosotros. De ${providers}:providers: proveedores, ${cheaper}:cheaper: cuestan menos, ${startingCheaper}:startingCheaper: empiezan por menos pero pueden costar más y ${dearer}:dearer: cuestan más.`,
  },
  faq: {
    heading: $localize`Preguntas frecuentes`,
    price: ({ enquiry, appointment, support }) => ({
      question: $localize`¿Cuánto cuesta un agente de IA para WhatsApp?`,
      answer: $localize`Con nosotros, el agente de consultas cuesta ${enquiry}:enquiry: y el de citas ${appointment}:appointment:, una sola vez, más ${support}:support: al mes desde el segundo. Cada uno funciona en WhatsApp o el chat de tu web: eliges uno. Aparte, el proveedor de IA y, si usas WhatsApp, Meta cobran en tu cuenta lo que consumes.`,
    }),
    others: [
      {
        question: $localize`¿Por qué los precios del mercado son tan distintos?`,
        answer: $localize`Porque cada oferta incluye cosas distintas: cuántos canales, cuánta información, si agenda citas o se conecta con otros programas, cuántos cambios y si cobra cada mes. Antes de comparar, pregunta qué incluye cada precio.`,
      },
      {
        question: $localize`¿Qué pago además del paquete?`,
        answer: $localize`Cada mes, desde el segundo, hay tres costos: el pago mensual a nosotros, los mensajes de WhatsApp y el uso de IA. Los dos últimos se pagan a Meta y a tu proveedor de IA, directamente desde tu cuenta. Los detalles y la fuente de Meta están en la sección de costos de cada mes, más arriba.`,
      },
      {
        question: $localize`¿Puedo tener el agente sin WhatsApp?`,
        answer: $localize`Sí. Los agentes de consultas y de citas funcionan en WhatsApp o el chat de tu web: eliges uno. Con el chat de tu web no hay cobro de WhatsApp: pagas el paquete, la cuota mensual y el uso de IA.`,
      },
    ],
  },
  next: {
    heading: $localize`Elige un paquete o pregúntanos`,
    text: $localize`Solo vendemos estos tres paquetes. Si no sabes cuál te conviene, mira si alguno te sirve o escríbenos.`,
    packagesLabel: $localize`Ver los paquetes`,
  },
};
