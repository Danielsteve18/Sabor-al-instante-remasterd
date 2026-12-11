"use client";

import { useActionState } from "react";
import { crearCategoria, type CategoriaState } from "@/app/admin/categorias/actions";

const CAMPO =
  "mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-foreground";

export function CategoriaCrearForm() {
  const [state, formAction, pending] = useActionState<CategoriaState, FormData>(
    crearCategoria,
    null,
  );
  const fe = state?.fieldErrors;

  return (
    <form
      action={formAction}
      noValidate
      className="grid gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground sm:grid-cols-[1fr_8rem]"
    >
      <div>
        <label htmlFor="nueva-nombre" className="text-sm font-medium">
          Nombre
        </label>
        <input
          id="nueva-nombre"
          name="name"
          type="text"
          maxLength={60}
          defaultValue={state?.values?.name}
          aria-invalid={fe?.name ? true : undefined}
          aria-describedby={fe?.name ? "nueva-nombre-error" : undefined}
          className={CAMPO}
        />
        {fe?.name && (
          <p id="nueva-nombre-error" className="mt-1 text-sm text-destructive">
            {fe.name}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="nueva-orden" className="text-sm font-medium">
          Orden
        </label>
        <input
          id="nueva-orden"
          name="sort_order"
          type="number"
          min={0}
          max={10000}
          placeholder="Al final"
          defaultValue={state?.values?.sort_order}
          aria-invalid={fe?.sort_order ? true : undefined}
          aria-describedby={fe?.sort_order ? "nueva-orden-error" : undefined}
          className={CAMPO}
        />
        {fe?.sort_order && (
          <p id="nueva-orden-error" className="mt-1 text-sm text-destructive">
            {fe.sort_order}
          </p>
        )}
      </div>

      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input
          name="active"
          type="checkbox"
          defaultChecked={state?.values ? state.values.active : true}
        />
        Visible en el menú
      </label>

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button
          type="submit"
          disabled={pending}
          aria-busy={pending}
          className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60"
        >
          {pending ? "Creando…" : "Crear categoría"}
        </button>
        {state?.error && (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        )}
        {state?.ok && (
          <p role="status" className="text-sm text-muted-foreground">
            {state.ok}
          </p>
        )}
      </div>
    </form>
  );
}
