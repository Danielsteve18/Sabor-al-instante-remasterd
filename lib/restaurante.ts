/**
 * Datos de contacto del restaurante en un solo lugar.
 * Los usan /contacto y /reservar para que nunca muestren información distinta.
 * El horario no va aquí: se lee de la tabla `schedule`.
 */
export const RESTAURANTE = {
  telefono: "+57 300 123 4567",
  telefonoHref: "tel:+573001234567",
  correo: "contacto@saboralinstante.com",
  direccionLinea1: "Viva Centro Comercial, Calle 2N #66-86 Km 11",
  direccionLinea2: "Buenaventura, Valle del Cauca",
} as const;
