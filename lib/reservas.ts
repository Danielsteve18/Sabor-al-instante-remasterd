import type { ScheduleDay } from "@/types/database";
import {
  CONFIG_POR_DEFECTO,
  OPCIONES_PERSONAS,
  franjasDelHorario,
  type ConfigReservas,
} from "@/lib/reservations/rules";

/**
 * Ayudas de presentación del formulario de reserva.
 * Las FRANJAS válidas no se calculan aquí: salen de `franjasDelHorario` (SAB-31),
 * la misma función que usa el servidor, para que el selector ofrezca exactamente
 * lo que el backend acepta (12:00 a 21:00 cada 30 min con el horario actual).
 */

/** Opciones de "N.° de personas" del negocio (RF-08). */
export const PERSONAS_OPCIONES = OPCIONES_PERSONAS;

const DIAS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
] as const;

export type OpcionHora = { valor: string; etiqueta: string };

const dos = (n: number) => String(n).padStart(2, "0");

/** Fecha de hoy en hora local, como `YYYY-MM-DD` (no usa UTC). */
export function fechaMinima(): string {
  const hoy = new Date();
  return `${hoy.getFullYear()}-${dos(hoy.getMonth() + 1)}-${dos(hoy.getDate())}`;
}

/** Día de la semana de una fecha `YYYY-MM-DD` (0 = domingo … 6 = sábado). */
export function diaSemana(fecha: string): number {
  const [anio, mes, dia] = fecha.split("-").map(Number);
  return new Date(anio, mes - 1, dia).getDay();
}

/** "12:00" → "12:00 PM", "13:30" → "1:30 PM", "21:00:00" → "9:00 PM". */
export function formatoHora12(hora: string): string {
  const [h, m] = hora.split(":").map(Number);
  const sufijo = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${dos(m)} ${sufijo}`;
}

/**
 * Horas reservables de un día según la tabla `schedule`.
 * Lista vacía = el restaurante está cerrado ese día (o no hay horario cargado).
 * `valor` va al servidor (`HH:MM`); `etiqueta` es lo que ve la persona.
 */
export function horasDelDia(
  dia: number,
  horarios: ScheduleDay[],
  config: ConfigReservas = CONFIG_POR_DEFECTO,
): OpcionHora[] {
  const registro = horarios.find((h) => h.day_of_week === dia) ?? null;
  return franjasDelHorario(registro, config).map((valor) => ({
    valor,
    etiqueta: formatoHora12(valor),
  }));
}

/** Mensaje cuando se elige un día cerrado: "…cerrado los domingos." */
export function mensajeDiaCerrado(dia: number): string {
  const nombre = DIAS[dia];
  const plural = nombre.endsWith("s") ? nombre : `${nombre}s`;
  return `El restaurante está cerrado los ${plural}.`;
}

/** Horario de la migración 0007. Solo se usa si no se entrega el de la base. */
const HORARIO_BASE: ScheduleDay[] = [0, 1, 2, 3, 4, 5, 6].map((d) => ({
  id: d,
  day_of_week: d,
  open_time: d === 0 ? null : "12:00",
  close_time: d === 0 ? null : "22:00",
  closed: d === 0,
}));

const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1);

function etiquetaDias(dias: number[]): string {
  if (dias.length === 1) {
    const nombre = DIAS[dias[0]];
    return capitalizar(nombre.endsWith("s") ? nombre : `${nombre}s`);
  }
  const primero = capitalizar(DIAS[dias[0]]);
  const ultimo = capitalizar(DIAS[dias[dias.length - 1]]);
  return dias.length === 2 ? `${primero} y ${ultimo}` : `${primero} a ${ultimo}`;
}

/**
 * Líneas de "Horarios de atención" a partir de `schedule`, agrupando días seguidos
 * con el mismo horario (ej. "Lunes a Sábado: 12:00 PM - 10:00 PM", "Domingos: Cerrado").
 */
export function resumenHorario(horarios: ScheduleDay[] = HORARIO_BASE): string[] {
  const datos = horarios.length > 0 ? horarios : HORARIO_BASE;
  const grupos: { dias: number[]; texto: string }[] = [];

  for (const d of [1, 2, 3, 4, 5, 6, 0]) {
    const r = datos.find((h) => h.day_of_week === d);
    const texto =
      !r || r.closed || !r.open_time || !r.close_time
        ? "Cerrado"
        : `${formatoHora12(r.open_time)} - ${formatoHora12(r.close_time)}`;
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.texto === texto) ultimo.dias.push(d);
    else grupos.push({ dias: [d], texto });
  }

  return grupos.map((g) => `${etiquetaDias(g.dias)}: ${g.texto}`);
}