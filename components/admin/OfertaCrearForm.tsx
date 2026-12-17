"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

const CAMPO =
  "mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-foreground";

type Plato = { id: number; name: string; price: number };
type Errores = Partial<Record<"dish_id" | "offer_date" | "offer_price" | "note", string>>;

/**
 * Formulario para programar una oferta del día (SAB-43).
 * Usa POST /api/admin/ofertas, que valida plato, fecha (hoy a 60 días) y precio menor al normal.
 */
export function OfertaCrearForm({ platos, hoy, limite }: { platos: Plato[]; hoy: string; limite: string }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [errores, setErrores] = useState<Errores>({});
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [platoId, setPlatoId] = useState("");

  const plato = platos.find((p) => String(p.id) === platoId);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    const cuerpo = {
      dish_id: Number(datos.get("dish_id")),
      offer_date: String(datos.get("offer_date") ?? ""),
      offer_price: Number(datos.get("offer_price")),
      note: String(datos.get("note") ?? ""),
    };
    setErrores({});
    setError(null);
    setOk(null);

    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/ofertas", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cuerpo),
        });
        const json = await res.json();
        if (!json.ok) {
          setErrores(json.fieldErrors ?? {});
          setError(json.error ?? (json.fieldErrors ? null : "No se pudo guardar la oferta."));
          return;
        }
        setOk("Oferta programada.");
        formRef.current?.reset();
        setPlatoId("");
        router.refresh();
      } catch {
        setError("No hay conexión. Intenta de nuevo.");
      }
    });
  }

  const ayuda = (campo: keyof Errores) =>
    errores[campo] ? (
      <p id={`oferta-${campo}-error`} className="mt-1 text-sm text-destructive">
        {errores[campo]}
      </p>
    ) : null;

  return (
    <form
      ref={formRef}
      onSubmit={enviar}
      noValidate
      className="grid gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]"
    >
      <div>
        <label htmlFor="oferta-dish_id" className="text-sm font-medium">
          Plato
        </label>
        <select
          id="oferta-dish_id"
          name="dish_id"
          required
          value={platoId}
          onChange={(e) => setPlatoId(e.target.value)}
          aria-invalid={errores.dish_id ? true : undefined}
          aria-describedby={errores.dish_id ? "oferta-dish_id-error" : undefined}
          className={CAMPO}
        >
          <option value="" disabled>
            Elige un plato
          </option>
          {platos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} · ${p.price}
            </option>
          ))}
        </select>
        {ayuda("dish_id")}
      </div>

      <div>
        <label htmlFor="oferta-offer_date" className="text-sm font-medium">
          Fecha
        </label>
        <input
          id="oferta-offer_date"
          name="offer_date"
          type="date"
          required
          min={hoy}
          max={limite}
          defaultValue={hoy}
          aria-invalid={errores.offer_date ? true : undefined}
          aria-describedby={errores.offer_date ? "oferta-offer_date-error" : undefined}
          className={CAMPO}
        />
        {ayuda("offer_date")}
      </div>

      <div>
        <label htmlFor="oferta-offer_price" className="text-sm font-medium">
          Precio de oferta
        </label>
        <input
          id="oferta-offer_price"
          name="offer_price"
          type="number"
          min="0.01"
          step="0.01"
          required
          placeholder={plato ? `Menos de ${plato.price}` : "0.00"}
          aria-invalid={errores.offer_price ? true : undefined}
          aria-describedby={errores.offer_price ? "oferta-offer_price-error" : undefined}
          className={CAMPO}
        />
        {ayuda("offer_price")}
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <label htmlFor="oferta-note" className="text-sm font-medium">
          Nota (opcional)
        </label>
        <input
          id="oferta-note"
          name="note"
          type="text"
          maxLength={200}
          placeholder="Ej.: Solo en almuerzo"
          aria-invalid={errores.note ? true : undefined}
          aria-describedby={errores.note ? "oferta-note-error" : undefined}
          className={CAMPO}
        />
        {ayuda("note")}
      </div>

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-3">
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
        >
          {pending ? "Guardando…" : "Programar oferta"}
        </button>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {ok && (
          <p role="status" className="text-sm text-primary">
            {ok}
          </p>
        )}
      </div>
    </form>
  );
}
