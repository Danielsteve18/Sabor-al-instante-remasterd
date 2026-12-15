"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export function AprobacionTestimonio({
  id,
  aprobado,
}: {
  id: number;
  aprobado: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const toggleAprobacion = () => {
    startTransition(async () => {
      await fetch(`/api/admin/testimonios/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approved: !aprobado }),
      });
      router.refresh();
    });
  };

  return (
    <button
      type="button"
      onClick={toggleAprobacion}
      disabled={pending}
      aria-busy={pending}
      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition disabled:opacity-60 ${
        aprobado
          ? "border border-input text-muted-foreground hover:bg-muted"
          : "bg-primary text-primary-foreground hover:opacity-90"
      }`}
    >
      {pending ? "…" : aprobado ? "Ocultar" : "Aprobar"}
    </button>
  );
}
