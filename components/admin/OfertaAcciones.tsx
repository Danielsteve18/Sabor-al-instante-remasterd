"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

/** Activar/desactivar y eliminar una oferta (PATCH y DELETE de /api/admin/ofertas/:id). */
export function OfertaAcciones({ id, activa }: { id: number; activa: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [preguntando, setPreguntando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function llamar(init: RequestInit) {
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/ofertas/${id}`, init);
        const json = await res.json().catch(() => ({}));
        if (!res.ok || json.ok === false) {
          setError(json.error ?? "No se pudo guardar el cambio.");
          return;
        }
        setPreguntando(false);
        router.refresh();
      } catch {
        setError("No hay conexión.");
      }
    });
  }

  const alternar = () =>
    llamar({
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !activa }),
    });

  const eliminar = () => llamar({ method: "DELETE" });

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={alternar}
          disabled={pending}
          aria-busy={pending}
          className={`rounded-md px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
            activa
              ? "border border-input text-muted-foreground hover:bg-muted"
              : "bg-primary text-primary-foreground hover:opacity-90"
          }`}
        >
          {activa ? "Desactivar" : "Activar"}
        </button>
        {preguntando ? (
          <>
            <button
              type="button"
              onClick={eliminar}
              disabled={pending}
              className="rounded-md bg-destructive px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              Sí, eliminar
            </button>
            <button
              type="button"
              onClick={() => setPreguntando(false)}
              disabled={pending}
              className="rounded-md border border-input px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted"
            >
              No
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setPreguntando(true)}
            disabled={pending}
            className="rounded-md border border-destructive px-3 py-1.5 text-xs font-semibold text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
          >
            Eliminar
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
