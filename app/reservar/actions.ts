"use server";

/*
 * Server Action del formulario de reserva (SAB-34).
 *
 * Es solo el puente entre el formulario y el backend (SAB-31 / SAB-32): lee el FormData,
 * llama a `crearReserva` de `@/lib/reservations/create` (que valida, revisa horario y cupo,
 * y guarda con sesión o como invitado) y devuelve el estado que espera el formulario
 * (`fieldErrors` y `values` como en `ReservaFormState`).
 *
 * Campos del formulario (atributo `name`): fecha, hora, personas, nombre y telefono.
 */

import { crearReserva as crearReservaBackend } from "@/lib/reservations/create";
import { leerFormulario, valoresDe } from "@/lib/reservations/validate";
import type { ReservaState } from "@/types/reservas";

const ERROR_GENERICO = "No pudimos crear la reserva. Intenta de nuevo en un momento.";

export async function crearReserva(
  _prev: ReservaState,
  formData: FormData,
): Promise<ReservaState> {
  const crudo = leerFormulario(formData);
  const values = valoresDe(crudo);

  let resultado;
  try {
    resultado = await crearReservaBackend(crudo);
  } catch (error) {
    // Por ejemplo, falta SUPABASE_SERVICE_ROLE_KEY en el servidor (reserva de invitado).
    console.error("crearReserva: error inesperado", error);
    return { error: ERROR_GENERICO, values };
  }

  if (!resultado.ok) {
    const fieldErrors = resultado.fieldErrors ?? {};
    const hayErrorDeCampo = Object.keys(fieldErrors).length > 0;
    return {
      // Sin error general ni de campo, nunca se devuelve un estado vacío.
      error: resultado.error ?? (hayErrorDeCampo ? undefined : ERROR_GENERICO),
      fieldErrors,
      values,
    };
  }

  const { reserva } = resultado;
  const personas = `${reserva.people} ${reserva.people === 1 ? "persona" : "personas"}`;
  return {
    ok: true,
    message: `¡Reserva registrada! ${reserva.reserved_date} a las ${reserva.reserved_time.slice(0, 5)} para ${personas}. Queda pendiente de confirmación.`,
  };
}