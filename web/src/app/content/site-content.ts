/**
 * Contenido editable del sitio.
 *
 * Todos los textos visibles viven aquí para poder ajustarlos sin tocar los
 * componentes. El nicho del primer paquete todavía no está elegido, así que los
 * textos son genéricos para pymes. Ver docs/contenido.md.
 */

export interface Feature {
  title: string;
  description: string;
}

export interface PricingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  highlighted?: boolean;
}

export interface DemoItem {
  title: string;
  description: string;
  status: string;
}

export const SITE = {
  brand: 'Agentes IA',
  tagline: 'Agentes de IA y automatización a medida para pymes',
  contactEmail: 'hola@example.com',
  year: new Date().getFullYear(),
};

export const NAV_LINKS = [
  { path: '/', label: 'Inicio', exact: true },
  { path: '/servicios', label: 'Servicios', exact: false },
  { path: '/demos', label: 'Demos', exact: false },
  { path: '/precios', label: 'Precios', exact: false },
  { path: '/contacto', label: 'Contacto', exact: false },
];

export const HOME = {
  title: 'Automatiza las tareas repetitivas de tu negocio con agentes de IA',
  subtitle:
    'Diseñamos, construimos y mantenemos agentes de IA que atienden clientes, ordenan documentos y conectan tus sistemas, para que tu equipo se dedique a lo importante.',
  primaryCta: 'Agenda una llamada',
  secondaryCta: 'Ver servicios',
  benefits: [
    {
      title: 'Respuestas en minutos, no en horas',
      description:
        'Un agente atiende consultas frecuentes las 24 horas y deriva a una persona cuando hace falta.',
    },
    {
      title: 'Menos trabajo manual',
      description:
        'Automatizamos la carga de datos, el seguimiento y los recordatorios entre tus herramientas.',
    },
    {
      title: 'Hecho a tu medida',
      description:
        'Partimos de tus procesos reales, empezamos por lo que más tiempo te quita y medimos el resultado.',
    },
  ] satisfies Feature[],
  steps: [
    {
      title: '1. Diagnóstico',
      description: 'Una llamada para entender tu proceso y detectar qué conviene automatizar.',
    },
    {
      title: '2. Prototipo',
      description: 'Un primer agente funcionando con tus datos en pocas semanas.',
    },
    {
      title: '3. Puesta en marcha',
      description: 'Integración con tus sistemas, capacitación y acompañamiento.',
    },
  ] satisfies Feature[],
};

export const SERVICES = {
  title: 'Servicios',
  intro: 'Soluciones prácticas que se adaptan a cómo trabaja tu negocio hoy.',
  items: [
    {
      title: 'Agentes de atención al cliente',
      description:
        'Responden preguntas frecuentes, toman datos y agendan citas por chat o mensajería.',
    },
    {
      title: 'Procesamiento de documentos',
      description:
        'Leen facturas, formularios o contratos, extraen la información y la cargan donde la necesitas.',
    },
    {
      title: 'Automatización de procesos',
      description:
        'Conectamos tus herramientas (planillas, CRM, correo) para eliminar pasos manuales.',
    },
    {
      title: 'Acompañamiento y mejora continua',
      description: 'Monitoreamos los agentes, medimos resultados y los ajustamos con el tiempo.',
    },
  ] satisfies Feature[],
};

export const DEMOS = {
  title: 'Demos',
  intro:
    'Muy pronto podrás probar nuestros agentes en vivo. Mientras tanto, agenda una llamada y te mostramos un ejemplo aplicado a tu caso.',
  items: [
    {
      title: 'Agente de agenda por mensajería',
      description: 'Atiende consultas y reserva turnos automáticamente.',
      status: 'Próximamente',
    },
    {
      title: 'Lectura de documentos',
      description: 'Sube un documento y obtén los datos clave ordenados.',
      status: 'Próximamente',
    },
  ] satisfies DemoItem[],
};

export const PRICING = {
  title: 'Precios',
  intro: 'Precios orientativos. Cada proyecto se cotiza después del diagnóstico inicial.',
  note: 'Los precios no incluyen impuestos ni el consumo de servicios de terceros (modelos de IA, mensajería).',
  plans: [
    {
      name: 'Diagnóstico',
      price: 'Gratis',
      period: '',
      description: 'Una llamada para entender tu necesidad.',
      features: ['Llamada de 30 minutos', 'Recomendaciones iniciales', 'Propuesta sin compromiso'],
    },
    {
      name: 'Agente inicial',
      price: 'Desde USD 000',
      period: 'pago único',
      description: 'Un agente enfocado en un proceso concreto.',
      features: [
        'Un caso de uso',
        'Integración con una herramienta',
        'Capacitación del equipo',
        '30 días de soporte',
      ],
      highlighted: true,
    },
    {
      name: 'Mantenimiento',
      price: 'Desde USD 000',
      period: 'por mes',
      description: 'Operación, monitoreo y mejoras continuas.',
      features: ['Monitoreo y ajustes', 'Informe mensual', 'Soporte prioritario'],
    },
  ] satisfies PricingPlan[],
};

export const CONTACT = {
  title: 'Agenda una llamada',
  intro: 'Cuéntanos sobre tu negocio y te contactaremos para coordinar una llamada sin compromiso.',
  successMessage: '¡Gracias! Recibimos tu mensaje y te escribiremos pronto.',
  errorMessage:
    'No pudimos enviar tu mensaje. Inténtalo de nuevo en unos minutos o escríbenos por correo.',
  privacyNote: 'Usaremos tus datos solo para responder a tu consulta.',
};
