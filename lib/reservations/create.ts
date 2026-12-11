import "server-only";

import { createClient, getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  traducirErrorReserva,
  validarReserva,
  valoresDe,
  type FieldErrors,
  type ReservaCruda,
} from "@/lib/reservations/validate";

export type ReservaCreada = {
  id: number;
  user_id: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  reserved_date: string;
  reserved_time: string;
  people: number;
  status: string;
  created_at: string;
};

export type ResultadoCrear =
  | { ok: true; reserva: ReservaCreada }
  | { ok: false; error?: string; fieldErrors: FieldErrors };

const COLUMNAS =
  "id, user_id, guest_name, guest_phone, reserved_date, reserved_time, people, status, created_at";

/**
 * Crea una reserva (SAB-32).
 * - Con sesión: queda a nombre del usuario (user_id = su id).
 * - Sin sesión: reserva de invitado con nombre y teléfono (user_id = null).
 * Valida con validarReserva (SAB-31). El trigger de la base vuelve a comprobar el cupo.
 */
export async function crearReserva(crudo: ReservaCruda): Promise<ResultadoCrear> {
  const user = await getSessionUser();
  const userId = user?.id ?? null;

  const validacion = await validarReserva(crudo, { userId });
  if (!validacion.ok) {
    return { ok: false, error: validacion.error, fieldErrors: validacion.fieldErrors ?? {} };
  }

  // user_id siempre lo pone el servidor: nunca viene del cliente.
  const fila = { ...validacion.data, user_id: userId };

  // RLS no deja que un invitado LEA la fila recién creada, y hace falta para devolverla.
  // Por eso el invitado inserta con el cliente de servidor (service_role), con user_id = null.
  // El trigger de reglas y cupo se ejecuta igual.
  const supabase = userId ? await createClient() : createAdminClient();

  const { data, error } = await supabase
    .from("reservations")
    .insert(fila)
    .select(COLUMNAS)
    .single();

  if (error) {
    const traducido = traducirErrorReserva(error, valoresDe(crudo));
    if (!traducido.ok) {
      return { ok: false, error: traducido.error, fieldErrors: traducido.fieldErrors ?? {} };
    }
    console.error("Error al crear la reserva:", error.code, error.message);
    return { ok: false, error: "No pudimos crear la reserva. Intenta de nuevo.", fieldErrors: {} };
  }

  return { ok: true, reserva: data as ReservaCreada };
}
