"use server";

/*
 * Server Action del formulario de reserva (SAB-34).
 *
 * Es solo el puente entre el formulario y el backend (SAB-31 / SAB-32): lee el FormData,
 * llama a `crearReserva` de `@/lib/reservations/create` (que valida, revisa horario y cupo,
 * y guarda con sesión o como invitado) y traduce su resultado al `ReservaState`
 * que espera el formulario.
 *
 * Campos del formulario (atributo `name`): fecha, hora, personas, nombre y telefono.
 */

import { crearReserva as crearReservaBackend } from "@/lib/reservations/create";
import { leerFormulario } from "@/lib/reservations/validate";
import type { ReservaState } from "@/types/reservas";

const ERROR_GENERICO = "No pudimos crear la reserva. Intenta de nuevo en un momento.";

export async function crearReserva(
  _prev: ReservaState,
  formData: FormData,
): Promise<ReservaState> {
  let resultado;
  try {
    resultado = await crearReservaBackend(leerFormulario(formData));
  } catch (error) {
    // Por ejemplo, falta SUPABASE_SERVICE_ROLE_KEY en el servidor (reserva de invitado).
    console.error("crearReserva: error inesperado", error);
    return { error: ERROR_GENERICO };
  }

  if (!resultado.ok) {
    // El formulario muestra un solo mensaje: se junta el general con los de cada campo.
    const mensajes = [
      resultado.error,
      ...Object.values(resultado.fieldErrors ?? {}),
    ].filter((m): m is string => typeof m === "string" && m.length > 0);

    return { error: [...new Set(mensajes)].join(" ") || ERROR_GENERICO };
  }

  const { reserva } = resultado;
  const personas = `${reserva.people} ${reserva.people === 1 ? "persona" : "personas"}`;
  return {
    ok: true,
    message: `¡Reserva registrada! ${reserva.reserved_date} a las ${reserva.reserved_time.slice(0, 5)} para ${personas}. Queda pendiente de confirmación.`,
  };
}