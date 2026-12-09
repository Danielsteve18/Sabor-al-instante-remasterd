import type { ReservaFormState } from "@/lib/reservations/rules";

/**
 * Lo que la Server Action `crearReserva` le devuelve al formulario.
 * Es el `ReservaFormState` del backend (SAB-31: `error`, `fieldErrors`, `values`, `ok`)
 * más un `message` opcional con el texto de éxito.
 * - `null` → todavía no se ha enviado nada.
 */
export type ReservaState =
  | (NonNullable<ReservaFormState> & { message?: string })
  | null;

/** Firma de una Server Action compatible con <ReservaForm action={...} />. */
export type ReservaAction = (
  prevState: ReservaState,
  formData: FormData,
) => Promise<ReservaState>;