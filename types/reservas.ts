/**
 * Lo que la acción `crearReserva` (backend, ELE-30) le devuelve al formulario.
 * - `ok: true`   → la reserva se guardó; `message` es opcional.
 * - `error`      → mensaje claro para la persona (domingo, hora fuera de horario, sin cupo…).
 * - `null`       → todavía no se ha enviado nada.
 */
export type ReservaState = {
  ok?: boolean;
  error?: string;
  message?: string;
} | null;

/** Firma de una Server Action compatible con <ReservaForm action={...} />. */
export type ReservaAction = (
  prevState: ReservaState,
  formData: FormData,
) => Promise<ReservaState>;
