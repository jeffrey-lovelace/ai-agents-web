import { MONTHLY_SUPPORT } from '../core/pricing/package-catalog';
import { SupportReportContent } from './site-content.model';

export const SUPPORT_REPORT_CONTENT: SupportReportContent = {
  heading: $localize`Qué recibes cada mes con el soporte`,
  intro: $localize`Cada mes te enviamos por escrito un informe corto de lo que hizo el soporte: cuántas conversaciones atendió el agente, qué preguntas no supo responder, qué cambios hicimos y cuántas horas de cambios usaste, y una mejora que te sugerimos.`,
  sample: {
    heading: $localize`Ejemplo de informe`,
    notice: $localize`Es un ejemplo con cifras inventadas. No es de ningún cliente.`,
    items: [
      { label: $localize`Conversaciones atendidas`, value: '120' },
      {
        label: $localize`Preguntas que el agente no supo responder`,
        value: $localize`Horarios en feriados y precio de un servicio nuevo`,
      },
      { label: $localize`Cambios hechos`, value: $localize`Actualizamos el horario de verano` },
      {
        label: $localize`Horas de cambios usadas`,
        value: $localize`0,5 de ${MONTHLY_SUPPORT.includedChangeHours}:hours: h`,
      },
      {
        label: $localize`Mejora sugerida`,
        value: $localize`Agregar a la información del agente los precios de los servicios nuevos`,
      },
    ],
  },
  privacy: $localize`El informe solo tiene números y temas resumidos. Nunca guarda ni muestra el texto de las conversaciones de tus clientes ni sus datos.`,
  adjust: {
    text: $localize`Si quieres que el informe incluya otra cosa o que omita algo, pídelo por escrito.`,
    label: $localize`Pedir un ajuste al informe`,
  },
  cancel: {
    heading: $localize`Cómo cancelar el soporte`,
    steps: [
      $localize`Puedes cancelar cuando quieras: escríbenos con el formulario de contacto, con el motivo «Ayuda con mi agente».`,
      $localize`El soporte se paga por mes adelantado y no es reembolsable. El mes ya pagado corre hasta su fin, y ahí el agente deja de funcionar. Te confirmamos la fecha por correo.`,
    ],
    notice: $localize`El primer mes viene incluido en cada paquete. Si no sigues con el soporte, el agente deja de funcionar al terminar el mes incluido. Te avisamos ${MONTHLY_SUPPORT.stopNoticeDays}:days: días antes.`,
  },
};
