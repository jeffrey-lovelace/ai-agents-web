import { LegalSection } from './site-content.model';

// Drafts for a lawyer. The privacy text says only what the code does: check api/, infra/ and ADRs 2, 5, 8 and 9
// before changing it, and change it when they change.

export const LEGAL_CONTENT = {
  draftNotice: $localize`Borrador sin validez. Falta la revisión de un abogado y completar lo que está entre corchetes dobles.`,
  privacyLink: $localize`Cómo usamos tus datos`,
  newTab: $localize`(se abre en otra pestaña)`,
} as const;

export const PRIVACY_SECTIONS: readonly LegalSection[] = [
  {
    heading: $localize`Quién responde por tus datos`,
    paragraphs: [
      $localize`[[Por completar: nombre legal del responsable, dirección, país, número de identificación tributaria y correo de contacto.]]`,
    ],
  },
  {
    heading: $localize`El formulario de contacto`,
    paragraphs: [
      $localize`Guardamos tu nombre, tu correo, tu empresa si la escribes, el motivo, tu mensaje, el idioma de la página y la fecha y hora. Los usamos para responder tu consulta.`,
      $localize`Se guardan en Microsoft Azure, en la región de Chile. Cuando llega un mensaje, Azure nos avisa por correo sin incluir tus datos.`,
      $localize`Un mensaje que un filtro automático marca como spam se descarta sin guardarse.`,
      $localize`[[Por completar: proveedor del correo con el que respondemos y dónde guarda la conversación.]]`,
    ],
  },
  {
    heading: $localize`Cuánto tiempo los guardamos`,
    paragraphs: [
      $localize`[[Propuesta por decidir: borramos tu mensaje del formulario 12 meses después de recibirlo.]]`,
    ],
  },
  {
    heading: $localize`La demo con inteligencia artificial`,
    paragraphs: [
      $localize`En cada turno, tu navegador envía la conversación, los horarios libres de ejemplo y el idioma de la página a nuestro servidor en Chile, y de ahí a un modelo de IA de Microsoft que los procesa en Estados Unidos.`,
      $localize`Nosotros no guardamos ni registramos la conversación: está en tu navegador y se borra al salir de la página o recargarla. Guardamos totales por día de uso y costo del modelo, sin texto.`,
      $localize`Microsoft puede guardar lo que sus filtros de abuso marquen, para que personal autorizado lo revise. No lo usa para entrenar modelos. No escribas datos personales en la demo.`,
    ],
  },
  {
    heading: $localize`Contador de visitas`,
    paragraphs: [
      $localize`Contamos vistas de páginas y pasos, como empezar o enviar el formulario. Sumamos por día, idioma y tipo de origen: directo, buscador, red social u otro. No guardamos identificadores, tu dirección IP ni la página de la que vienes.`,
    ],
  },
  {
    heading: $localize`Tu dirección IP`,
    paragraphs: [
      $localize`Para frenar abusos, nuestro servidor usa tu dirección IP en memoria: minutos para el formulario y el contador, y hasta un día para la demo. No la guardamos ni la registramos.`,
      $localize`Como en cualquier sitio web, Microsoft la recibe para entregarte las páginas y responder a tu navegador.`,
    ],
  },
  {
    heading: $localize`Tu navegador`,
    paragraphs: [
      $localize`No usamos cookies, analítica de terceros ni publicidad. Tu navegador guarda dos cosas:`,
    ],
    lists: [
      {
        items: [
          $localize`El idioma que elegiste, hasta que borres los datos del sitio.`,
          $localize`Si pausaste la animación del inicio, hasta que cierres la pestaña.`,
        ],
      },
    ],
  },
  {
    heading: $localize`Quién procesa los datos`,
    paragraphs: [
      $localize`Microsoft, con sus servicios de Azure: aloja el sitio y el servidor, guarda los mensajes y ejecuta el modelo de la demo.`,
    ],
  },
  {
    heading: $localize`Cómo pedir acceso o borrado`,
    paragraphs: [
      $localize`Escríbenos con el formulario de contacto, con el correo por el que preguntas: elige cualquier motivo y di si quieres ver, corregir o borrar tus datos. El formulario no comprueba el correo, así que primero respondemos a esa dirección para confirmar que el pedido es tuyo. Ese pedido también se guarda como un mensaje.`,
    ],
  },
  {
    heading: $localize`Pendiente de revisión legal`,
    paragraphs: [
      $localize`[[Por completar por un abogado: base legal, derechos según tu país, transferencias internacionales, plazo de respuesta, menores de edad y cambios a esta política.]]`,
    ],
  },
];
