"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

type ConfirmButtonProps = {
  /** Texto del botón inicial, p. ej. "Eliminar". */
  label: string;
  /** Pregunta que aparece al pedir confirmación. */
  question: string;
  /** Texto del botón que confirma, p. ej. "Sí, eliminar". */
  confirmLabel: string;
  /** Clases del botón inicial. */
  className?: string;
};

/**
 * Botón de dos pasos para acciones que no se pueden deshacer.
 * Debe ir dentro de un <form action={...}>: el primer clic solo pregunta;
 * el segundo ("confirmLabel") envía el formulario.
 */
export function ConfirmButton({ label, question, confirmLabel, className }: ConfirmButtonProps) {
  const { pending } = useFormStatus();
  const [asking, setAsking] = useState(false);
  const submitted = useRef(false);

  // Al terminar el envío vuelve al estado inicial (útil si la acción devolvió un error).
  useEffect(() => {
    if (pending) {
      submitted.current = true;
    } else if (submitted.current) {
      submitted.current = false;
      setAsking(false);
    }
  }, [pending]);

  if (!asking) {
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={
          className ??
          "rounded-md border border-destructive px-3 py-1.5 text-sm font-semibold text-destructive hover:bg-muted"
        }
      >
        {label}
      </button>
    );
  }

  return (
    <span role="group" aria-label={question} className="inline-flex flex-wrap items-center gap-2">
      <span className="text-sm text-foreground">{question}</span>
      <button
        type="submit"
        disabled={pending}
        aria-busy={pending}
        className="rounded-md bg-destructive px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Procesando…" : confirmLabel}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => setAsking(false)}
        className="rounded-md border border-input px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-muted disabled:opacity-60"
      >
        No
      </button>
    </span>
  );
}
