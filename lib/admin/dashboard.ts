import "server-only";

import { esFecha, hoyBogota } from "@/lib/admin/reservas";
import { createClient } from "@/lib/supabase/server";

export type RangoDashboard = { desde: string; hasta: string };

export type MetricasReservas = {
  total: number;
  pendientes: number;
  confirmadas: number;
  canceladas: number;
  personas: number;
};

export type MetricasMensajes = {
  total: number;
  nuevos: number;
  atendidos: number;
};

export type MetricasPlatos = {
  total: number;
  disponibles: number;
  noDisponibles: number;
};

export type PuntoDia = { fecha: string; label: string; reservas: number; personas: number };

export type DashboardData = {
  rango: RangoDashboard;
  reservas: MetricasReservas;
  mensajes: MetricasMensajes;
  platos: MetricasPlatos;
  serie: PuntoDia[];
};

function bogotaDateOffset(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Límite ISO de inicio de día en Bogotá (UTC-5, sin horario de verano). */
function inicioDiaBogotaIso(fecha: string): string {
  return new Date(`${fecha}T00:00:00.000-05:00`).toISOString();
}

/** Límite ISO exclusivo del día siguiente en Bogotá. */
function finDiaBogotaIsoExclusivo(fecha: string): string {
  const d = new Date(`${fecha}T00:00:00.000-05:00`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString();
}

function clampFecha(valor: string | undefined, fallback: string): string {
  return esFecha(valor) ? valor : fallback;
}

export function resolverRango(desdeParam?: string, hastaParam?: string): RangoDashboard {
  const hoy = hoyBogota();
  let desde = clampFecha(desdeParam, bogotaDateOffset(-29));
  let hasta = clampFecha(hastaParam, hoy);
  if (desde > hasta) [desde, hasta] = [hasta, desde];
  // Limita a 90 días para no traer series enormes.
  const maxDesde = new Date(`${hasta}T12:00:00Z`);
  maxDesde.setUTCDate(maxDesde.getUTCDate() - 89);
  const minDesde = maxDesde.toISOString().slice(0, 10);
  if (desde < minDesde) desde = minDesde;
  return { desde, hasta };
}

function listarDias(desde: string, hasta: string): string[] {
  const dias: string[] = [];
  const cursor = new Date(`${desde}T12:00:00Z`);
  const fin = new Date(`${hasta}T12:00:00Z`);
  while (cursor <= fin) {
    dias.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dias;
}

function etiquetaDia(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", { day: "2-digit", month: "short", timeZone: "UTC" }).format(
    new Date(`${fecha}T12:00:00Z`),
  );
}

export async function obtenerDashboard(rango: RangoDashboard): Promise<DashboardData> {
  const supabase = await createClient();

  const [reservasRes, mensajesRes, platosRes] = await Promise.all([
    supabase
      .from("reservations")
      .select("reserved_date, status, people")
      .gte("reserved_date", rango.desde)
      .lte("reserved_date", rango.hasta),
    supabase
      .from("contact_messages")
      .select("status, created_at")
      .gte("created_at", inicioDiaBogotaIso(rango.desde))
      .lt("created_at", finDiaBogotaIsoExclusivo(rango.hasta)),
    supabase.from("dishes").select("id, available"),
  ]);

  if (reservasRes.error) throw new Error(`No se pudieron leer las reservas: ${reservasRes.error.message}`);
  if (mensajesRes.error) throw new Error(`No se pudieron leer los mensajes: ${mensajesRes.error.message}`);
  if (platosRes.error) throw new Error(`No se pudieron leer los platos: ${platosRes.error.message}`);

  const reservasRows = reservasRes.data ?? [];
  const mensajesRows = mensajesRes.data ?? [];
  const platosRows = platosRes.data ?? [];

  const reservas: MetricasReservas = {
    total: reservasRows.length,
    pendientes: 0,
    confirmadas: 0,
    canceladas: 0,
    personas: 0,
  };
  const porDia = new Map<string, { reservas: number; personas: number }>();
  for (const r of reservasRows) {
    if (r.status === "pendiente") reservas.pendientes += 1;
    else if (r.status === "confirmada") reservas.confirmadas += 1;
    else if (r.status === "cancelada") reservas.canceladas += 1;
    reservas.personas += r.people ?? 0;
    const actual = porDia.get(r.reserved_date) ?? { reservas: 0, personas: 0 };
    actual.reservas += 1;
    actual.personas += r.people ?? 0;
    porDia.set(r.reserved_date, actual);
  }

  const mensajes: MetricasMensajes = { total: mensajesRows.length, nuevos: 0, atendidos: 0 };
  for (const m of mensajesRows) {
    if (m.status === "atendido") mensajes.atendidos += 1;
    else mensajes.nuevos += 1;
  }

  const platos: MetricasPlatos = {
    total: platosRows.length,
    disponibles: platosRows.filter((p) => p.available).length,
    noDisponibles: platosRows.filter((p) => !p.available).length,
  };

  const serie: PuntoDia[] = listarDias(rango.desde, rango.hasta).map((fecha) => {
    const punto = porDia.get(fecha) ?? { reservas: 0, personas: 0 };
    return { fecha, label: etiquetaDia(fecha), reservas: punto.reservas, personas: punto.personas };
  });

  return { rango, reservas, mensajes, platos, serie };
}
