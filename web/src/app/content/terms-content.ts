/** What the terms of sale say that no other page says. The rest comes from the packages and their prices. */
export const TERMS_TEXTS = {
  seller: {
    heading: $localize`Quién vende`,
    text: $localize`[[Por completar: nombre legal del vendedor, dirección, país, número de identificación tributaria y correo de contacto.]]`,
  },
  reminder: $localize`Si falta el formulario, te enviamos un recordatorio al tercer día.`,
  unpaid: $localize`Si no pagas la segunda mitad, el agente no se activa y la primera mitad no se devuelve.`,
  testing: $localize`Prueba y cambios`,
  pending: {
    heading: $localize`Pendiente de revisión legal`,
    text: $localize`[[Por completar por un abogado: ley aplicable y jurisdicción, límites de responsabilidad, derechos del consumidor frente a la regla de no reembolso, impuestos y facturas, y tratamiento de datos de los clientes de tu negocio, en especial para clínicas.]]`,
  },
} as const;
