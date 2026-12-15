"use client";

import { useState } from "react";
import { eliminarPlato } from "@/app/admin/platos/actions";

export function EliminarPlato({ id, nombre }: { id: number; nombre: string }) {
  const [confirmando, setConfirmando] = useState(false);

  if (confirmando) {
    return (
      <form action={eliminarPlato} className="flex items-center gap-2">
        <input type="hidden" name="id" value={id} />
        <span className="text-xs text-muted-foreground">¿Seguro?</span>
        <button
          type="submit"
          className="rounded-md bg-destructive px-2.5 py-1 text-xs font-semibold text-white transition hover:opacity-90"
        >
          Sí, eliminar
        </button>
        <button
          type="button"
          onClick={() => setConfirmando(false)}
          className="rounded-md border border-input px-2.5 py-1 text-xs font-semibold text-foreground transition hover:bg-muted"
        >
          No
        </button>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setConfirmando(true)}
      className="text-sm font-semibold text-destructive underline underline-offset-2 hover:no-underline"
    >
      Eliminar
    </button>
  );
}
