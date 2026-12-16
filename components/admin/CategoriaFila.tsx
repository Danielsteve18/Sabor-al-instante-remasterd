"use client";

import { useActionState } from "react";
import {
  editarCategoria,
  eliminarCategoria,
  type CategoriaState,
} from "@/app/admin/categorias/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";

export type CategoriaAdmin = {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  active: boolean;
};

const CAMPO =
  "mt-1 block w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";

const LABEL = "text-xs font-semibold uppercase tracking-wide text-muted-foreground";

export function CategoriaFila({
  categoria,
  platos,
}: {
  categoria: CategoriaAdmin;
  platos: number;
}) {
  const [edicion, editar, guardando] = useActionState<CategoriaState, FormData>(
    editarCategoria,
    null,
  );
  const [borrado, borrar] = useActionState<CategoriaState, FormData>(eliminarCategoria, null);
  const fe = edicion?.fieldErrors;
  const idNombre = `cat-${categoria.id}-nombre`;
  const idOrden = `cat-${categoria.id}-orden`;

  return (
    <li className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition hover:shadow-md">
      {/* Cabecera con estado */}
      <div className="flex flex-wrap items-center gap-3 border-b border-border bg-muted/40 px-5 py-3">
        <span
          aria-hidden="true"
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
            categoria.active
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground"
          }`}
        >
          {categoria.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold leading-tight">{categoria.name}</p>
          <p className="text-xs text-muted-foreground">
            /{categoria.slug} · Orden {categoria.sort_order}
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
            categoria.active
              ? "bg-primary/15 text-primary"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 rounded-full ${categoria.active ? "bg-primary" : "bg-muted-foreground"}`}
          />
          {categoria.active ? "Visible" : "Oculta"}
        </span>
        <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-semibold text-muted-foreground tabular-nums">
          {platos} {platos === 1 ? "plato" : "platos"}
        </span>
      </div>

      {/* Formulario de edición */}
      <form
        action={editar}
        noValidate
        className="grid gap-4 px-5 py-4 sm:grid-cols-[1fr_7rem_auto] sm:items-start"
      >
        <input type="hidden" name="id" value={categoria.id} />

        <div>
          <label htmlFor={idNombre} className={LABEL}>
            Nombre
          </label>
          <input
            id={idNombre}
            name="name"
            type="text"
            maxLength={60}
            defaultValue={edicion?.values?.name ?? categoria.name}
            aria-invalid={fe?.name ? true : undefined}
            aria-describedby={fe?.name ? `${idNombre}-error` : undefined}
            className={CAMPO}
          />
          {fe?.name && (
            <p id={`${idNombre}-error`} className="mt-1 text-sm text-destructive">
              {fe.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={idOrden} className={LABEL}>
            Orden
          </label>
          <input
            id={idOrden}
            name="sort_order"
            type="number"
            min={0}
            max={10000}
            defaultValue={edicion?.values?.sort_order ?? String(categoria.sort_order)}
            aria-invalid={fe?.sort_order ? true : undefined}
            aria-describedby={fe?.sort_order ? `${idOrden}-error` : undefined}
            className={CAMPO}
          />
          {fe?.sort_order && (
            <p id={`${idOrden}-error`} className="mt-1 text-sm text-destructive">
              {fe.sort_order}
            </p>
          )}
        </div>

        <div className="flex items-end gap-3 sm:flex-col sm:items-stretch">
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-input bg-background px-3 py-2 text-sm font-medium transition hover:bg-muted">
            <input
              name="active"
              type="checkbox"
              defaultChecked={edicion?.values ? edicion.values.active : categoria.active}
              className="h-4 w-4 accent-primary"
            />
            Visible
          </label>
          <button
            type="submit"
            disabled={guardando}
            aria-busy={guardando}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-3">
        <form action={borrar}>
          <input type="hidden" name="id" value={categoria.id} />
          <ConfirmButton
            label="Eliminar categoría"
            question={`¿Eliminar «${categoria.name}»? No se puede deshacer.`}
            confirmLabel="Sí, eliminar"
          />
        </form>
        <div aria-live="polite" className="text-sm">
          {edicion?.error && <p className="text-destructive">{edicion.error}</p>}
          {edicion?.ok && <p className="text-primary">{edicion.ok}</p>}
          {borrado?.error && <p className="text-destructive">{borrado.error}</p>}
        </div>
      </div>
    </li>
  );
}
