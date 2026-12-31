import { FirstTaskContent } from './site-content.model';

/** The guide "first-task". The keys are the results and reasons that its rules return. */
export const FIRST_TASK_CONTENT: FirstTaskContent = {
  invitation: {
    text: $localize`¿No sabes por dónde empezar?`,
    label: $localize`Mira si alguno de los tres te sirve`,
  },
  questions: {
    task: {
      label: $localize`¿Qué tarea tienes en mente?`,
      options: [
        { value: 'enquiries', label: $localize`Responder consultas` },
        { value: 'appointments', label: $localize`Agendar citas` },
        { value: 'invoices', label: $localize`Registrar facturas` },
        { value: 'spreadsheets', label: $localize`Pasar datos entre planillas` },
        { value: 'other', label: $localize`Otra tarea` },
      ],
    },
    hoursPerWeek: { label: $localize`¿Cuántas horas a la semana les toma, entre todos?` },
    steps: {
      label: $localize`¿Los pasos son siempre los mismos?`,
      options: [
        { value: 'same', label: $localize`Casi siempre los mismos` },
        { value: 'mostly', label: $localize`Cambian a veces` },
        { value: 'varies', label: $localize`Cambian cada vez` },
      ],
    },
    information: {
      label: $localize`¿La información que usan ya es digital?`,
      options: [
        { value: 'digital', label: $localize`Sí, toda` },
        { value: 'partly', label: $localize`Solo una parte` },
        { value: 'paper', label: $localize`No, está en papel` },
      ],
    },
  },
  results: {
    goodFirst: {
      heading: $localize`Buena tarea para empezar`,
      text: $localize`Cumple lo que hace falta.`,
    },
    needsPreparation: {
      heading: $localize`Necesita algo de preparación`,
      text: $localize`Se puede hacer, pero antes conviene resolver esto:`,
    },
    notYet: {
      heading: $localize`Todavía no conviene`,
      text: $localize`Con lo que nos cuentas, te recomendamos empezar por otra tarea:`,
    },
  },
  reasons: {
    ready: $localize`Se repite con los mismos pasos, la información ya es digital y toma tiempo cada semana.`,
    littleTime: $localize`Toma menos de una hora a la semana, así que hay poco que ganar.`,
    someStepsChange: $localize`Algunos pasos cambian: hay que acordar qué hacer en cada caso.`,
    stepsChange: $localize`Los pasos cambian cada vez: primero hay que ordenar cómo se hace.`,
    partlyOnPaper: $localize`Parte de la información está en papel: hay que pasarla a digital.`,
    onPaper: $localize`La información está en papel: hay que escanearla o registrarla en digital.`,
  },
  noPackage: {
    heading: $localize`Hoy no tenemos un paquete para esto`,
    text: $localize`Solo vendemos tres paquetes: consultas, citas y lectura de documentos.`,
  },
  doneBy: $localize`Lo hace este paquete:`,
  hoursPerYear: {
    label: $localize`Hoy les toma al año`,
    note: $localize`Es una estimación del tiempo actual, con 52 semanas, y no de un ahorro.`,
  },
  nextSteps: {
    pricing: $localize`Ver precios`,
    anotherTask: $localize`Probar con otra tarea`,
    writtenQuestion: $localize`Preguntar por escrito`,
  },
  contactNote: $localize`Si preguntas por escrito, llevamos tus respuestas al formulario. Puedes cambiarlas antes de enviar.`,
  rules: {
    heading: $localize`Cómo decidimos`,
    items: [
      $localize`Buena para empezar: al menos una hora a la semana, casi siempre los mismos pasos y toda la información digital.`,
      $localize`Todavía no: menos de una hora a la semana, o pasos que cambian cada vez con la información en papel.`,
      $localize`Necesita preparación: todos los demás casos.`,
    ],
  },
  message: {
    task: $localize`Mi tarea`,
    hoursPerWeek: $localize`Horas a la semana`,
    steps: $localize`Pasos`,
    information: $localize`Información digital`,
    result: $localize`Resultado de la guía`,
  },
};
