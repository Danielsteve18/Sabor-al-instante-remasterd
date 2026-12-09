"use client";

import { eliminarPlato } from "@/app/admin/platos/actions";

export function EliminarPlato({ id, nombre }: { id: number; nombre: string }) {
  return (
    <form
      action={eliminarPlato}
      onSubmit={(e) => {
        if (!confirm(`¿Eliminar "${nombre}"? También se borran sus ofertas.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm font-semibold text-destructive underline">Eliminar</button>
    </form>
  );
}
