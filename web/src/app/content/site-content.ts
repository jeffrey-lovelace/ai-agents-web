import { ANSWER_TIME } from './answer-time';
import { CONTACT_CONTENT } from './contact-content';
import { FIRST_TASK_CONTENT } from './first-task-content';
import { MONTHLY_COSTS_CONTENT } from './monthly-costs-content';
import { SiteContent } from './site-content.model';

/**
 * Every text of the site, in Spanish. Edit it here, without touching the components, and update its
 * translations in src/locale in the same change.
 * The target niche is still open, so keep the examples valid for any small business.
 */
export const SITE_CONTENT: SiteContent = {
  // The brand name is not translated.
  brandName: 'Agentes a medida',
  navigation: [
    { label: $localize`Servicios`, page: 'services' },
    { label: $localize`Demos`, page: 'demos' },
    { label: $localize`Precios`, page: 'pricing' },
  ],
  callToAction: {
    label: $localize`Escríbenos`,
    heading: $localize`Cuéntanos qué tarea te quita más tiempo`,
    text: $localize`Te decimos por correo si conviene automatizarla y por dónde empezar, en ${ANSWER_TIME}:answerTime: como máximo.`,
  },
  languagePicker: {
    label: $localize`Idioma`,
    note: $localize`Guardamos tu elección en este navegador.`,
  },
  footer: {
    tagline: $localize`Agentes de IA y automatización a medida para pequeñas y medianas empresas.`,
  },
  pages: {
    home: {
      title: $localize`Agentes de IA para pymes`,
      description: $localize`Agentes de IA y automatización a medida para pymes: atención de consultas, citas y documentos, conectados a las herramientas que ya usas.`,
      heading: $localize`Agentes de\u00a0IA a la\u00a0medida de\u00a0tu empresa`,
      intro: $localize`Automatizamos el trabajo repetitivo, como responder consultas, agendar citas o leer documentos, con las herramientas que ya usas.`,
    },
    services: {
      title: $localize`Servicios`,
      description: $localize`Agentes conversacionales, automatización de procesos, lectura de documentos e integraciones para pymes.`,
      heading: $localize`Qué podemos automatizar`,
      intro: $localize`Empezamos por una sola tarea, la que más tiempo te quita, y crecemos desde ahí.`,
    },
    demos: {
      title: $localize`Demos`,
      description: $localize`Demos de agentes de IA para pymes: agenda por WhatsApp y lectura de documentos.`,
      heading: $localize`Demos para probar antes de decidir`,
      intro: $localize`Estamos preparando las primeras. Si quieres contarnos un caso como el tuyo, escríbenos.`,
    },
    pricing: {
      title: $localize`Precios`,
      description: $localize`Cómo se contrata un agente de IA a medida y qué incluye cada etapa.`,
      heading: $localize`Pagas por lo que tu empresa necesita`,
      intro: $localize`Cada etapa se contrata por separado y tiene un alcance acordado por escrito.`,
    },
    contact: {
      title: $localize`Contacto`,
      description: $localize`Escríbenos tus preguntas sobre agentes de IA, tu agente o tu facturación. Respondemos por correo.`,
      heading: $localize`Escríbenos`,
      intro: $localize`Respondemos por correo en ${ANSWER_TIME}:answerTime: como máximo.`,
    },
    firstTask: {
      title: $localize`Qué automatizar primero`,
      description: $localize`Una guía corta para saber si una tarea de tu empresa es buena para automatizar primero.`,
      heading: $localize`¿Qué automatizo primero?`,
      intro: $localize`Piensa en una tarea que se repite y responde cuatro preguntas. Ves el resultado al momento y no guardamos tus respuestas.`,
    },
  },
  fitDiagram: {
    incomingLabel: $localize`Lo que llega`,
    incoming: [
      $localize`Un mensaje de un cliente`,
      $localize`Un pedido de cita`,
      $localize`Una factura en PDF`,
    ],
    agentLabel: $localize`Tu agente`,
    outcomeLabel: $localize`Lo que queda hecho`,
    outcomes: [
      $localize`Consulta respondida`,
      $localize`Cita en tu agenda`,
      $localize`Datos en tu sistema`,
    ],
  },
  servicesHeading: $localize`Lo que construimos`,
  services: [
    {
      icon: 'messages-square',
      name: $localize`Agentes conversacionales`,
      summary: $localize`Responden consultas con la información de tu empresa y pasan a una persona cuando hace falta.`,
      examples: [
        $localize`Preguntas frecuentes`,
        $localize`Citas y recordatorios`,
        $localize`Seguimiento de consultas`,
      ],
    },
    {
      icon: 'workflow',
      name: $localize`Automatización de procesos`,
      summary: $localize`Encadenan las tareas que hoy alguien repite a mano entre varias aplicaciones.`,
      examples: [
        $localize`Registro de pedidos`,
        $localize`Avisos internos`,
        $localize`Reportes periódicos`,
      ],
    },
    {
      icon: 'file-text',
      name: $localize`Lectura de documentos`,
      summary: $localize`Extraen los datos de facturas, formularios o contratos y los dejan listos para revisar.`,
      examples: [
        $localize`Facturas de proveedores`,
        $localize`Formularios escaneados`,
        $localize`Contratos`,
      ],
    },
    {
      icon: 'plug',
      name: $localize`Integraciones`,
      summary: $localize`Conectan el agente con tu agenda, tu correo, tus planillas o tu sistema de gestión.`,
      examples: [$localize`Agenda y correo`, $localize`Planillas`, $localize`Sistemas con API`],
    },
  ],
  process: {
    heading: $localize`Cómo trabajamos`,
    intro: $localize`Cuatro pasos, y puedes parar después de cualquiera.`,
    steps: [
      {
        name: $localize`Mensaje`,
        detail: $localize`Nos escribes qué tarea es, quién la hace hoy y qué herramientas usa.`,
      },
      {
        name: $localize`Propuesta`,
        detail: $localize`Recibes el alcance, el plazo y el precio por escrito.`,
      },
      {
        name: $localize`Prueba`,
        detail: $localize`Tu equipo usa el agente con casos reales y ajustamos lo necesario.`,
      },
      {
        name: $localize`Puesta en marcha`,
        detail: $localize`El agente entra a trabajar y acompañamos el arranque.`,
      },
    ],
  },
  firstTask: FIRST_TASK_CONTENT,
  demos: [
    {
      icon: 'calendar-check',
      name: $localize`Agenda por WhatsApp`,
      summary: $localize`Un agente que responde consultas, propone horarios libres y confirma la cita.`,
      status: $localize`En preparación`,
    },
    {
      icon: 'file-text',
      name: $localize`Lectura de documentos`,
      summary: $localize`Subes una factura o un formulario y el agente devuelve los datos ordenados.`,
      status: $localize`En preparación`,
    },
  ],
  pricing: {
    priceFallback: $localize`Precio según alcance`,
    note: $localize`Escríbenos tu caso: te decimos qué etapa te conviene y recibes un precio cerrado antes de empezar.`,
    plans: [
      {
        name: $localize`Diagnóstico`,
        summary: $localize`Para saber qué conviene automatizar y qué no.`,
        price: null,
        includes: [
          $localize`Revisión de tus tareas`,
          $localize`Prioridades recomendadas`,
          $localize`Propuesta con alcance y plazo`,
        ],
      },
      {
        name: $localize`Agente a medida`,
        summary: $localize`Para resolver una tarea concreta de principio a fin.`,
        price: null,
        includes: [
          $localize`Diseño y desarrollo`,
          $localize`Conexión con tus herramientas`,
          $localize`Prueba con casos reales`,
        ],
      },
      {
        name: $localize`Acompañamiento`,
        summary: $localize`Para que el agente siga funcionando bien con el tiempo.`,
        price: null,
        includes: [
          $localize`Seguimiento del uso`,
          $localize`Ajustes y mejoras`,
          $localize`Soporte a tu equipo`,
        ],
      },
    ],
    monthlyCosts: MONTHLY_COSTS_CONTENT,
  },
  contact: CONTACT_CONTENT,
};
