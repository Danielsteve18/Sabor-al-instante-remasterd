/**
 * Resumen legible del horario de atención a partir de la tabla `schedule`.
 * Función pura (sin acceso a la base) para poder usarla y probarla en cualquier lado.
 */

export type ScheduleRow = {
  day_of_week: number; // 0 = domingo
  open_time: string | null;
  close_time: string | null;
  closed: boolean;
};

export type ScheduleLine = { label: string; hours: string };

const DAY_NAMES = [
  "domingo",
  "lunes",
  "martes",
  "miércoles",
  "jueves",
  "viernes",
  "sábado",
];

/** Semana de lunes a domingo. */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/** "19:30:00" → "7:30 PM" */
export function formatTime12h(value: string): string {
  const [h, m] = value.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function hoursOf(row: ScheduleRow | undefined): string {
  if (!row || row.closed || !row.open_time || !row.close_time) return "Cerrado";
  return `${formatTime12h(row.open_time)} - ${formatTime12h(row.close_time)}`;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function labelFor(days: number[]): string {
  const names = days.map((d) => DAY_NAMES[d]);
  if (names.length === 1) return capitalize(names[0]);
  if (names.length === 2) return capitalize(`${names[0]} y ${names[1]}`);
  return capitalize(`${names[0]} a ${names[names.length - 1]}`);
}

/** Agrupa los días consecutivos con el mismo horario: "Lunes a sábado: 12:00 PM - 10:00 PM". */
export function summarizeSchedule(rows: ScheduleRow[]): ScheduleLine[] {
  if (rows.length === 0) return [];
  const byDay = new Map(rows.map((r) => [r.day_of_week, r]));

  const lines: ScheduleLine[] = [];
  let run: number[] = [];
  let runHours = "";

  const flush = () => {
    if (run.length > 0) lines.push({ label: labelFor(run), hours: runHours });
    run = [];
  };

  for (const day of WEEK_ORDER) {
    const hours = hoursOf(byDay.get(day));
    if (run.length > 0 && hours !== runHours) flush();
    run.push(day);
    runHours = hours;
  }
  flush();
  return lines;
}
