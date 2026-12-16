import { SiteContent } from './site-content.model';

/**
 * Every text of the site. Edit it here, without touching the components.
 * The target niche is still open, so keep the examples valid for any small business.
 */
export const SITE_CONTENT: SiteContent = {
  brandName: 'Agentes a medida',
  navigation: [
    { label: 'Servicios', path: '/servicios' },
    { label: 'Demos', path: '/demos' },
    { label: 'Precios', path: '/precios' },
  ],
  callToAction: {
    label: 'Agendar una llamada',
    heading: 'Cuéntanos qué tarea te quita más tiempo',
    text: 'En una llamada vemos si conviene automatizarla y por dónde empezar.',
  },
  footer: {
    tagline: 'Agentes de IA y automatización a medida para pequeñas y medianas empresas.',
  },
  pages: {
    home: {
      title: 'Agentes de IA para pymes',
      description:
        'Agentes de IA y automatización a medida para pymes: atención de consultas, citas y documentos, conectados a las herramientas que ya usas.',
      heading: 'Agentes de\u00a0IA a la\u00a0medida de\u00a0tu empresa',
      intro:
        'Automatizamos el trabajo repetitivo, como responder consultas, agendar citas o leer documentos, con las herramientas que ya usas.',
    },
    services: {
      title: 'Servicios',
      description:
        'Agentes conversacionales, automatización de procesos, lectura de documentos e integraciones para pymes.',
      heading: 'Qué podemos automatizar',
      intro: 'Empezamos por una sola tarea, la que más tiempo te quita, y crecemos desde ahí.',
    },
    demos: {
      title: 'Demos',
      description:
        'Demos de agentes de IA para pymes: agenda por WhatsApp y lectura de documentos.',
      heading: 'Demos para probar antes de decidir',
      intro:
        'Estamos preparando las primeras. Si quieres ver una con un caso como el tuyo, agenda una llamada.',
    },
    pricing: {
      title: 'Precios',
      description: 'Cómo se contrata un agente de IA a medida y qué incluye cada etapa.',
      heading: 'Pagas por lo que tu empresa necesita',
      intro: 'Cada etapa se contrata por separado y tiene un alcance acordado por escrito.',
    },
    contact: {
      title: 'Contacto',
      description: 'Agenda una llamada para ver qué tareas de tu empresa se pueden automatizar.',
      heading: 'Agenda una llamada',
      intro: 'Cuéntanos qué quieres automatizar y cuándo te queda bien hablar.',
    },
    notFound: {
      title: 'Página no encontrada',
      description: 'La página que buscas no existe o cambió de dirección.',
      heading: 'No encontramos esta página',
      intro: 'Puede que la dirección haya cambiado. Desde el inicio llegas a todo el sitio.',
    },
  },
  fitDiagram: {
    incomingLabel: 'Lo que llega',
    incoming: ['Un mensaje de un cliente', 'Un pedido de cita', 'Una factura en PDF'],
    agentLabel: 'Tu agente',
    outcomeLabel: 'Lo que queda hecho',
    outcomes: ['Consulta respondida', 'Cita en tu agenda', 'Datos en tu sistema'],
  },
  servicesHeading: 'Lo que construimos',
  services: [
    {
      icon: 'messages-square',
      name: 'Agentes conversacionales',
      summary:
        'Responden consultas con la información de tu empresa y pasan a una persona cuando hace falta.',
      examples: ['Preguntas frecuentes', 'Citas y recordatorios', 'Seguimiento de consultas'],
    },
    {
      icon: 'workflow',
      name: 'Automatización de procesos',
      summary: 'Encadenan las tareas que hoy alguien repite a mano entre varias aplicaciones.',
      examples: ['Registro de pedidos', 'Avisos internos', 'Reportes periódicos'],
    },
    {
      icon: 'file-text',
      name: 'Lectura de documentos',
      summary:
        'Extraen los datos de facturas, formularios o contratos y los dejan listos para revisar.',
      examples: ['Facturas de proveedores', 'Formularios escaneados', 'Contratos'],
    },
    {
      icon: 'plug',
      name: 'Integraciones',
      summary:
        'Conectan el agente con tu agenda, tu correo, tus planillas o tu sistema de gestión.',
      examples: ['Agenda y correo', 'Planillas', 'Sistemas con API'],
    },
  ],
  process: {
    heading: 'Cómo trabajamos',
    intro: 'Cuatro pasos, y puedes parar después de cualquiera.',
    steps: [
      { name: 'Llamada', detail: 'Entendemos la tarea, quién la hace hoy y qué herramientas usa.' },
      { name: 'Propuesta', detail: 'Recibes el alcance, el plazo y el precio por escrito.' },
      {
        name: 'Prueba',
        detail: 'Tu equipo usa el agente con casos reales y ajustamos lo necesario.',
      },
      { name: 'Puesta en marcha', detail: 'El agente entra a trabajar y acompañamos el arranque.' },
    ],
  },
  demos: [
    {
      icon: 'calendar-check',
      name: 'Agenda por WhatsApp',
      summary: 'Un agente que responde consultas, propone horarios libres y confirma la cita.',
      status: 'En preparación',
    },
    {
      icon: 'file-text',
      name: 'Lectura de documentos',
      summary: 'Subes una factura o un formulario y el agente devuelve los datos ordenados.',
      status: 'En preparación',
    },
  ],
  pricing: {
    priceFallback: 'Precio según alcance',
    note: 'En la llamada te decimos qué etapa te conviene y recibes un precio cerrado antes de empezar.',
    plans: [
      {
        name: 'Diagnóstico',
        summary: 'Para saber qué conviene automatizar y qué no.',
        price: null,
        includes: [
          'Revisión de tus tareas',
          'Prioridades recomendadas',
          'Propuesta con alcance y plazo',
        ],
      },
      {
        name: 'Agente a medida',
        summary: 'Para resolver una tarea concreta de principio a fin.',
        price: null,
        includes: [
          'Diseño y desarrollo',
          'Conexión con tus herramientas',
          'Prueba con casos reales',
        ],
      },
      {
        name: 'Acompañamiento',
        summary: 'Para que el agente siga funcionando bien con el tiempo.',
        price: null,
        includes: ['Seguimiento del uso', 'Ajustes y mejoras', 'Soporte a tu equipo'],
      },
    ],
  },
  contact: {
    privacyNote: 'Usamos estos datos solo para responder tu consulta.',
    successHeading: 'Recibimos tu solicitud',
    successText:
      'Te escribiremos al correo que nos dejaste para confirmar el horario de la llamada.',
  },
};
