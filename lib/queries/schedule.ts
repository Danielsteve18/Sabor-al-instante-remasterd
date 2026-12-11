import { createClient } from "@/lib/supabase/server";
import { summarizeSchedule, type ScheduleLine, type ScheduleRow } from "@/lib/schedule-summary";

/** Horario de atención resumido por grupos de días. Lectura pública (RLS: `schedule_select`). */
export async function getScheduleSummary(): Promise<ScheduleLine[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schedule")
    .select("day_of_week, open_time, close_time, closed")
    .order("day_of_week", { ascending: true });

  if (error) throw new Error(`No se pudo leer el horario: ${error.message}`);
  return summarizeSchedule((data ?? []) as ScheduleRow[]);
}
