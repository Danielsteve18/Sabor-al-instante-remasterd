import type { Metadata } from "next";
import { ReservaForm } from "@/components/forms/ReservaForm";
import { ReservaHero } from "@/components/sections/ReservaHero";
import { ReservaInfo } from "@/components/sections/ReservaInfo";
import { CONFIG_POR_DEFECTO, type ConfigReservas } from "@/lib/reservations/rules";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { ScheduleDay } from "@/types/database";
import { crearReserva } from "./actions";

export const metadata: Metadata = {
  title: "Reservar",
  description:
    "Reserva tu mesa en Sabor al Instante: elige día, hora y número de personas.",
};

export default async function ReservarPage() {
  const supabase = await createClient();

  // Lecturas públicas (RLS de 0007): el selector ofrece solo las franjas que el servidor acepta.
  const [horarios, ajustes, user] = await Promise.all([
    supabase
      .from("schedule")
      .select("id, day_of_week, open_time, close_time, closed")
      .order("day_of_week"),
    supabase
      .from("reservation_settings")
      .select(
        "max_people_per_slot, slot_minutes, last_slot_before_close_minutes, max_days_ahead, timezone",
      )
      .maybeSingle(),
    getSessionUser(),
  ]);

  if (horarios.error) console.error("Error leyendo schedule:", horarios.error.message);

  const config = (ajustes.data as ConfigReservas | null) ?? CONFIG_POR_DEFECTO;

  return (
    <main className="flex-1 bg-brand-night">
      <ReservaHero />

      <section className="px-[15px] py-[60px] min-[993px]:py-[90px]">
        <div className="mx-auto grid max-w-[1100px] gap-10 rounded-[18px] bg-brand-carbon p-[26px] shadow-[0_8px_30px_rgba(0,0,0,0.35)] min-[501px]:p-10 min-[901px]:grid-cols-[1fr_1.2fr]">
          <ReservaInfo horarios={(horarios.data ?? []) as ScheduleDay[]} />

          <div>
            <h2 className="mb-5 text-[26px] font-bold text-brand-white">
              Completa tus datos
            </h2>
            <ReservaForm
              action={crearReserva}
              horarios={(horarios.data ?? []) as ScheduleDay[]}
              config={config}
              conSesion={Boolean(user)}
            />
          </div>
        </div>
      </section>
    </main>
  );
}