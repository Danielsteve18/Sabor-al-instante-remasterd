import type { ScheduleDay } from "@/types/database";

/** Opciones de "N.° de personas" del negocio (RF-08). */
export const PERSONAS_OPCIONES = [1, 2, 5, 10, 15, 20] as const;

const DIAS = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
] as const;

type Franja = { abre: number; cierra: number };

/**
 * Horario por defecto (el de `lista.js` del sitio original).
 * `abre` y `cierra` son horas enteras; `cierra` es la última hora reservable.
 * `null` = cerrado. Cuando haya una consulta de la tabla `schedule`, se pasa
 * a las funciones como `horarios` y estos valores dejan de usarse.
 */
const HORARIO_POR_DEFECTO: Record<number, Franja | null> = {
  0: null, // domingo
  1: { abre: 10, cierra: 21 },
  2: { abre: 10, cierra: 21 },
  3: { abre: 10, cierra: 21 },
  4: { abre: 10, cierra: 21 },
  5: { abre: 9, cierra: 22 },
  6: { abre: 9, cierra: 22 },
};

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

/** "10" → "10:00 AM", "13" → "1:00 PM". */
export function formatoHora12(hora: number): string {
  const sufijo = hora >= 12 ? "PM" : "AM";
  const h12 = hora % 12 === 0 ? 12 : hora % 12;
  return `${h12}:00 ${sufijo}`;
}

/** Franja (abre/cierra) de un día, usando `horarios` si se entrega o el valor por defecto. */
function franjaDelDia(dia: number, horarios?: ScheduleDay[]): Franja | null {
  if (horarios && horarios.length > 0) {
    const registro = horarios.find((h) => h.day_of_week === dia);
    if (!registro || registro.closed || !registro.open_time || !registro.close_time) {
      return null;
    }
    return {
      abre: parseInt(registro.open_time.slice(0, 2), 10),
      cierra: parseInt(registro.close_time.slice(0, 2), 10),
    };
  }
  return HORARIO_POR_DEFECTO[dia] ?? null;
}

/**
 * Horas reservables de un día, una por hora, de apertura a cierre.
 * Lista vacía = el restaurante está cerrado ese día.
 * `valor` va al servidor (`HH:00`); `etiqueta` es lo que ve la persona.
 */
export function horasDelDia(dia: number, horarios?: ScheduleDay[]): OpcionHora[] {
  const franja = franjaDelDia(dia, horarios);
  if (!franja) return [];
  const horas: OpcionHora[] = [];
  for (let h = franja.abre; h <= franja.cierra; h++) {
    horas.push({ valor: `${dos(h)}:00`, etiqueta: formatoHora12(h) });
  }
  return horas;
}

/** Mensaje cuando se elige un día cerrado: "…cerrado los domingos." */
export function mensajeDiaCerrado(dia: number): string {
  return `El restaurante está cerrado los ${DIAS[dia]}s.`;
}

/**
 * Líneas de "Horarios de atención" a partir del mismo horario que usa el
 * selector de hora, para que lo que se lee y lo que se puede elegir coincidan.
 */
export function resumenHorario(): string[] {
  const lunJue = HORARIO_POR_DEFECTO[1]!;
  const vieSab = HORARIO_POR_DEFECTO[5]!;
  return [
    `Lunes a Jueves: ${formatoHora12(lunJue.abre)} - ${formatoHora12(lunJue.cierra)}`,
    `Viernes y Sábados: ${formatoHora12(vieSab.abre)} - ${formatoHora12(vieSab.cierra)}`,
    "Domingos: Cerrado",
  ];
}
