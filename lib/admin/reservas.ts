import type { ReservationStatus } from "@/types/database";

export const ESTADOS: readonly ReservationStatus[] = ["pendiente", "confirmada", "cancelada"];

export const ETIQUETA_ESTADO: Record<ReservationStatus, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  cancelada: "Cancelada",
};

export const AVISOS_OK: Record<string, string> = {
  confirmada: "Reserva confirmada.",
  cancelada: "Reserva cancelada.",
};

export const AVISOS_ERROR: Record<string, string> = {
  transicion: "Esa reserva ya no admite ese cambio de estado.",
  cambio: "La reserva cambió mientras la mirabas. Ya está actualizada.",
  permiso: "No tienes permiso para cambiar reservas.",
  fallo: "No pudimos actualizar la reserva. Intenta de nuevo.",
};

export function esEstado(valor: string | undefined): valor is ReservationStatus {
  return (ESTADOS as readonly string[]).includes(valor ?? "");
}

export function esFecha(valor: string | undefined): valor is string {
  return /^\d{4}-\d{2}-\d{2}$/.test(valor ?? "") && !Number.isNaN(Date.parse(`${valor}T12:00:00Z`));
}

/** Fecha de hoy en Bogotá (YYYY-MM-DD), que es la zona del restaurante. */
export function hoyBogota(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** "2026-12-09" → "miércoles, 9 de diciembre de 2026". Acepta también ISO timestamp. */
export function formatearFecha(fecha: string): string {
  const esISO = fecha.includes("T");
  const d = new Date(esISO ? fecha : `${fecha}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return fecha;
  return new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: esISO ? "America/Bogota" : "UTC",
  }).format(d);
}

/** "19:30:00" → "19:30". */
export function formatearHora(hora: string): string {
  return hora.slice(0, 5);
}

export function formatearCreada(iso: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Bogota",
  }).format(new Date(iso));
}

/** Primer valor de un parámetro de la URL (puede venir repetido). */
export function unico(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}
