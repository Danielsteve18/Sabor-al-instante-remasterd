import "server-only";

import { createClient, getSessionUser } from "@/lib/supabase/server";
import { ahoraEn, horaAMinutos } from "@/lib/reservations/rules";

/** Debe coincidir con la política reservations_cancel_own (0009). */
export const MIN_HORAS_CANCELACION = 2;
const ZONA = "America/Bogota";

type Estado = "pendiente" | "confirmada" | "cancelada";

export type MiReserva = {
  id: number;
  reserved_date: string;
  reserved_time: string;
  people: number;
  status: Estado;
  created_at: string;
  puedeCancelar: boolean;
};

/** Minutos que faltan para la reserva, en hora de Colombia (negativo si ya pasó). */
export function minutosHasta(fecha: string, hora: string, ahora = ahoraEn(ZONA)): number {
  const dias = (Date.parse(`${fecha}T00:00:00Z`) - Date.parse(`${ahora.fecha}T00:00:00Z`)) / 86_400_000;
  return dias * 1440 + (horaAMinutos(hora.slice(0, 5)) ?? 0) - ahora.minutos;
}

/** Regla de cancelación: solo pendientes y con más de MIN_HORAS_CANCELACION de anticipación. */
export function sePuedeCancelar(r: { status: string; reserved_date: string; reserved_time: string }): boolean {
  return r.status === "pendiente" && minutosHasta(r.reserved_date, r.reserved_time) > MIN_HORAS_CANCELACION * 60;
}

/** Reservas del usuario con sesión, de la más reciente a la más antigua. */
export async function listarMisReservas(): Promise<MiReserva[]> {
  const user = await getSessionUser();
  if (!user) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reservations")
    .select("id, reserved_date, reserved_time, people, status, created_at")
    .eq("user_id", user.id) // Un admin ve todas por RLS; aquí solo las propias.
    .order("reserved_date", { ascending: false })
    .order("reserved_time", { ascending: false });

  if (error) {
    console.error("Error listando reservas:", error.message);
    return [];
  }

  return (data ?? []).map((r) => {
    const fila = r as Omit<MiReserva, "puedeCancelar">;
    return { ...fila, puedeCancelar: sePuedeCancelar(fila) };
  });
}

/** Cancela una reserva propia. RLS y la política 0009 lo vuelven a comprobar en la base. */
export async function cancelarReserva(id: number): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, error: "Inicia sesión para cancelar tus reservas." };
  if (!Number.isInteger(id) || id <= 0) return { ok: false, error: "Reserva no válida." };

  const supabase = await createClient();
  const { data } = await supabase
    .from("reservations")
    .select("id, status, reserved_date, reserved_time")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  const reserva = data as { id: number; status: Estado; reserved_date: string; reserved_time: string } | null;

  if (!reserva) return { ok: false, error: "No encontramos esa reserva entre las tuyas." };
  if (reserva.status === "cancelada") return { ok: false, error: "Esa reserva ya estaba cancelada." };
  if (reserva.status === "confirmada") {
    return { ok: false, error: "Una reserva confirmada no se cancela desde aquí. Comunícate con el restaurante." };
  }
  if (!sePuedeCancelar(reserva)) {
    return { ok: false, error: `Solo puedes cancelar hasta ${MIN_HORAS_CANCELACION} horas antes de la reserva.` };
  }

  const { data: actualizada, error } = await supabase
    .from("reservations")
    .update({ status: "cancelada" })
    .eq("id", id)
    .eq("user_id", user.id)
    .eq("status", "pendiente")
    .select("id")
    .maybeSingle();

  if (error || !actualizada) {
    if (error) console.error("Error cancelando reserva:", error.message);
    return { ok: false, error: "No pudimos cancelar la reserva. Intenta de nuevo." };
  }
  return { ok: true };
}
