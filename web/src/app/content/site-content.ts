import { SiteContent } from './site-content.model';

/** The longest a customer waits for an answer. Every promise on the site uses it. */
const ANSWER_TIME = 'un día hábil';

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
    label: 'Escríbenos',
    heading: 'Cuéntanos qué tarea te quita más tiempo',
    text: `Te decimos por correo si conviene automatizarla y por dónde empezar, en ${ANSWER_TIME} como máximo.`,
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
        'Estamos preparando las primeras. Si quieres contarnos un caso como el tuyo, escríbenos.',
    },
    pricing: {
      title: 'Precios',
      description: 'Cómo se contrata un agente de IA a medida y qué incluye cada etapa.',
      heading: 'Pagas por lo que tu empresa necesita',
      intro: 'Cada etapa se contrata por separado y tiene un alcance acordado por escrito.',
    },
    contact: {
      title: 'Contacto',
      description:
        'Escríbenos tus preguntas sobre agentes de IA, tu agente o tu facturación. Respondemos por correo.',
      heading: 'Escríbenos',
      intro: `Respondemos por correo en ${ANSWER_TIME} como máximo.`,
    },
    firstTask: {
      title: 'Qué automatizar primero',
      description:
        'Una guía corta para saber si una tarea de tu empresa es buena para automatizar primero.',
      heading: '¿Qué automatizo primero?',
      intro:
        'Piensa en una tarea que se repite y responde cuatro preguntas. Ves el resultado al momento y no guardamos tus respuestas.',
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
      {
        name: 'Mensaje',
        detail: 'Nos escribes qué tarea es, quién la hace hoy y qué herramientas usa.',
      },
      { name: 'Propuesta', detail: 'Recibes el alcance, el plazo y el precio por escrito.' },
      {
        name: 'Prueba',
        detail: 'Tu equipo usa el agente con casos reales y ajustamos lo necesario.',
      },
      { name: 'Puesta en marcha', detail: 'El agente entra a trabajar y acompañamos el arranque.' },
    ],
  },
  firstTask: {
    invitation: {
      text: '¿No sabes por dónde empezar?',
      label: 'Descubre qué automatizar primero',
    },
    questions: {
      task: {
        label: '¿Qué tarea tienes en mente?',
        options: [
          { value: 'enquiries', label: 'Responder consultas' },
          { value: 'appointments', label: 'Agendar citas' },
          { value: 'invoices', label: 'Registrar facturas' },
          { value: 'spreadsheets', label: 'Pasar datos entre planillas' },
          { value: 'other', label: 'Otra tarea' },
        ],
      },
      hoursPerWeek: { label: '¿Cuántas horas a la semana les toma, entre todos?' },
      steps: {
        label: '¿Los pasos son siempre los mismos?',
        options: [
          { value: 'same', label: 'Casi siempre los mismos' },
          { value: 'mostly', label: 'Cambian a veces' },
          { value: 'varies', label: 'Cambian cada vez' },
        ],
      },
      information: {
        label: '¿La información que usan ya es digital?',
        options: [
          { value: 'digital', label: 'Sí, toda' },
          { value: 'partly', label: 'Solo una parte' },
          { value: 'paper', label: 'No, está en papel' },
        ],
      },
    },
    results: {
      goodFirst: {
        heading: 'Buena primera candidata',
        text: 'Esta tarea reúne lo que buscamos para empezar.',
      },
      needsPreparation: {
        heading: 'Necesita algo de preparación',
        text: 'Se puede automatizar, pero antes conviene resolver esto:',
      },
      notYet: {
        heading: 'Todavía no conviene automatizarla',
        text: 'Con lo que nos cuentas, te recomendamos empezar por otra tarea:',
      },
    },
    reasons: {
      ready:
        'Se repite con los mismos pasos, la información ya es digital y toma tiempo cada semana.',
      littleTime: 'Toma menos de una hora a la semana, así que hay poco que ganar.',
      someStepsChange: 'Algunos pasos cambian: hay que acordar qué hacer en cada caso.',
      stepsChange: 'Los pasos cambian cada vez: primero hay que ordenar cómo se hace.',
      partlyOnPaper: 'Parte de la información está en papel: hay que pasarla a digital.',
      onPaper: 'La información está en papel: hay que escanearla o registrarla en digital.',
    },
    hoursPerYear: {
      label: 'Hoy les toma al año',
      note: 'Es una estimación del tiempo actual, con 52 semanas, y no de un ahorro.',
    },
    nextSteps: {
      pricing: 'Ver precios',
      anotherTask: 'Probar con otra tarea',
      writtenQuestion: 'Preguntar por escrito',
    },
    contactNote:
      'Si preguntas por escrito, llevamos tus respuestas al formulario. Puedes cambiarlas antes de enviar.',
    rules: {
      heading: 'Cómo decidimos',
      items: [
        'Buena candidata: al menos una hora a la semana, casi siempre los mismos pasos y toda la información digital.',
        'Todavía no: menos de una hora a la semana, o pasos que cambian cada vez con la información en papel.',
        'Necesita preparación: todos los demás casos.',
      ],
    },
    message: {
      task: 'Quiero automatizar',
      hoursPerWeek: 'Horas a la semana',
      steps: 'Pasos',
      information: 'Información digital',
      result: 'Resultado de la guía',
    },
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
    note: 'Escríbenos tu caso: te decimos qué etapa te conviene y recibes un precio cerrado antes de empezar.',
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
    monthlyCosts: {
      heading: 'Qué pagas cada mes y a quién',
      intro:
        'Son tres costos separados. Nosotros cobramos nuestro trabajo. Meta y el proveedor de IA cobran directamente a tu cuenta, sin pasar por nosotros.',
      labels: { payee: 'Quién cobra', changesWith: 'Qué lo cambia' },
      work: {
        name: 'Nuestro trabajo',
        payee:
          'Nosotros, según la etapa que elijas. No incluimos ni revendemos los otros dos costos.',
        changesWith:
          'El alcance del agente. El precio se acuerda en la llamada y lo recibes cerrado antes de empezar.',
        setup:
          'Nuestro trabajo incluye crear la cuenta de WhatsApp (Meta) y la cuenta de tu proveedor de IA a tu nombre, para que ellos te cobren directamente.',
      },
      messages: {
        name: 'Mensajes de WhatsApp',
        payee: 'Meta, desde tu cuenta de WhatsApp Business, con tu método de pago.',
        changesWith: 'Cuántas respuestas envía el agente cada mes.',
        details: [
          'Los mensajes que escribe tu cliente son gratis.',
          'Cada número de teléfono tiene 1.000 mensajes de servicio gratis al mes. Las respuestas del agente que pasen de ese límite se cobran.',
          'Desde el 1 de octubre de 2026, los mensajes de utilidad dentro de la ventana de 24 horas también se cobran.',
          'Si la cuenta no tiene método de pago, Meta deja de entregar los mensajes de servicio una vez usados los gratuitos.',
        ],
        checkedOn: 'Revisado el 17 de diciembre de 2026.',
        source: {
          label: 'Tarifas oficiales de Meta para WhatsApp',
          url: 'https://developers.facebook.com/documentation/business-messaging/whatsapp/pricing',
        },
      },
      ai: {
        name: 'Uso de IA',
        payee: 'El proveedor de IA que elijas, directamente a tu cuenta.',
        changesWith: 'Cuántas conversaciones atiende el agente y las tarifas de ese proveedor.',
      },
      withoutWhatsApp: {
        question: '¿Y si no uso WhatsApp?',
        answer:
          'Entonces el costo de WhatsApp no aplica. Los otros dos costos siguen: nuestro trabajo y el uso de IA.',
      },
    },
  },
  contact: {
    privacyNote: 'Usamos estos datos solo para responder tu consulta.',
    successHeading: 'Recibimos tu mensaje',
    successText: `Te respondemos al correo que nos dejaste, en ${ANSWER_TIME} como máximo.`,
    submitLabel: 'Enviar mensaje',
    reason: {
      label: 'Motivo',
      placeholder: 'Elige un motivo',
      error: 'Elige un motivo de la lista.',
      options: [
        { value: 'BeforeBuying', label: 'Pregunta antes de comprar' },
        { value: 'AgentHelp', label: 'Ayuda con mi agente' },
        { value: 'Billing', label: 'Facturación' },
      ],
    },
    formHeading: 'Envíanos un mensaje',
    questions: {
      heading: 'Preguntas frecuentes',
      items: [
        {
          question: '¿Cuánto cuesta un agente?',
          answer:
            'Depende de la tarea. Cuéntanos tu caso y recibes por escrito el alcance, el plazo y un precio cerrado antes de empezar.',
        },
        {
          question: '¿Funciona con las herramientas que ya uso?',
          answer:
            'Podemos conectar agendas, correo, planillas y sistemas con API. Dinos cuáles usas y te confirmamos si se puede.',
        },
        {
          question: '¿Qué pongo en el mensaje si quiero automatizar una tarea?',
          answer:
            'Qué tarea es, quién la hace hoy, cuánto tiempo toma y qué herramientas usa. No incluyas contraseñas ni datos de tus clientes.',
        },
        {
          question: '¿Cómo pido ayuda con mi agente?',
          answer: `Con este mismo formulario: elige el motivo «Ayuda con mi agente» y cuéntanos qué pasó y cuándo. Respondemos por correo en ${ANSWER_TIME} como máximo.`,
        },
      ],
    },
  },
};
