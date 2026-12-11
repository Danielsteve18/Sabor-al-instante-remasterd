import { cancelarReserva, confirmarReserva } from "@/app/admin/reservas/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import type { ReservationStatus } from "@/types/database";

/**
 * Botones de estado de una reserva.
 * pendiente → confirmar o cancelar · confirmada → cancelar · cancelada → sin acciones.
 * `volver` es la ruta (con filtros) a la que se regresa después de actuar.
 */
export function ReservaAcciones({
  id,
  status,
  volver,
}: {
  id: number;
  status: ReservationStatus;
  volver: string;
}) {
  if (status === "cancelada") {
    return <span className="text-sm text-muted-foreground">Sin acciones</span>;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {status === "pendiente" && (
        <form action={confirmarReserva}>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="volver" value={volver} />
          <button
            type="submit"
            className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground"
          >
            Confirmar
          </button>
        </form>
      )}
      <form action={cancelarReserva}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="volver" value={volver} />
        <ConfirmButton
          label="Cancelar"
          question="¿Cancelar la reserva? No se puede reactivar."
          confirmLabel="Sí, cancelar"
        />
      </form>
    </div>
  );
}
