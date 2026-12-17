"use client";

import { useEffect, useRef, useState } from "react";

type Estado =
  | { tipo: "inicio" }
  | { tipo: "enviando" }
  | { tipo: "ok"; mensaje: string }
  | { tipo: "error"; error?: string; fieldErrors: Record<string, string> };

const inputClass =
  "rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";

export function ContactoForm() {
  const [estado, setEstado] = useState<Estado>({ tipo: "inicio" });
  const mostradoEn = useRef(0);
  useEffect(() => {
    mostradoEn.current = Date.now();
  }, []);

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setEstado({ tipo: "enviando" });
    const datos = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // El tiempo de llenado se mide aquí, con el mismo reloj al inicio y al final.
        body: JSON.stringify({ ...datos, tiempo_llenado: Date.now() - mostradoEn.current }),
      });
      const json = await res.json();
      setEstado(json.ok ? { tipo: "ok", mensaje: json.mensaje } : { tipo: "error", error: json.error, fieldErrors: json.fieldErrors ?? {} });
    } catch {
      setEstado({ tipo: "error", error: "No hay conexión. Intenta de nuevo.", fieldErrors: {} });
    }
  }

  if (estado.tipo === "ok") {
    return <p role="status" className="rounded-md bg-card p-4 text-card-foreground">{estado.mensaje}</p>;
  }

  const fe = estado.tipo === "error" ? estado.fieldErrors : {};

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-4">
      {/* Trampa anti-spam: oculta para personas, los bots suelen llenarla. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>No llenar <input type="text" name="sitio_web" tabIndex={-1} autoComplete="off" /></label>
      </div>

      {(["nombre", "correo", "mensaje"] as const).map((campo) => {
        const errorId = `${campo}-error`;
        return (
          <div key={campo} className="flex flex-col gap-1">
            <label htmlFor={campo} className="capitalize text-foreground">{campo}</label>
            {campo === "mensaje" ? (
              <textarea
                id={campo}
                name={campo}
                rows={5}
                aria-invalid={fe[campo] ? true : undefined}
                aria-describedby={fe[campo] ? errorId : undefined}
                className={inputClass}
              />
            ) : (
              <input
                id={campo}
                name={campo}
                type={campo === "correo" ? "email" : "text"}
                autoComplete={campo === "correo" ? "email" : "name"}
                aria-invalid={fe[campo] ? true : undefined}
                aria-describedby={fe[campo] ? errorId : undefined}
                className={inputClass}
              />
            )}
            {fe[campo] && <p id={errorId} className="text-sm text-destructive">{fe[campo]}</p>}
          </div>
        );
      })}

      {estado.tipo === "error" && estado.error && (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{estado.error}</p>
      )}

      <button
        type="submit"
        disabled={estado.tipo === "enviando"}
        className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60"
      >
        {estado.tipo === "enviando" ? "Enviando…" : "Enviar mensaje"}
      </button>
    </form>
  );
}
