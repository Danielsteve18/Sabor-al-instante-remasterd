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
  "mt-1 block w-full rounded-md border border-input bg-background px-3 py-2 text-foreground";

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
    <li className="rounded-lg border border-border bg-card p-4 text-card-foreground">
      <form
        action={editar}
        noValidate
        className="grid gap-3 sm:grid-cols-[1fr_6rem_auto_auto] sm:items-start"
      >
        <input type="hidden" name="id" value={categoria.id} />

        <div>
          <label htmlFor={idNombre} className="text-sm font-medium">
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
          <p className="mt-1 text-xs text-muted-foreground">
            /{categoria.slug} · {platos} {platos === 1 ? "plato" : "platos"}
          </p>
        </div>

        <div>
          <label htmlFor={idOrden} className="text-sm font-medium">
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

        <label className="flex items-center gap-2 pt-7 text-sm">
          <input
            name="active"
            type="checkbox"
            defaultChecked={edicion?.values ? edicion.values.active : categoria.active}
          />
          Visible
        </label>

        <button
          type="submit"
          disabled={guardando}
          aria-busy={guardando}
          className="mt-0 rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60 sm:mt-6"
        >
          {guardando ? "Guardando…" : "Guardar"}
        </button>
      </form>

      <form action={borrar} className="mt-3 flex flex-wrap items-center gap-3">
        <input type="hidden" name="id" value={categoria.id} />
        <ConfirmButton
          label="Eliminar"
          question={`¿Eliminar «${categoria.name}»? No se puede deshacer.`}
          confirmLabel="Sí, eliminar"
        />
      </form>

      <div aria-live="polite" className="mt-2 text-sm">
        {edicion?.error && <p className="text-destructive">{edicion.error}</p>}
        {edicion?.ok && <p className="text-muted-foreground">{edicion.ok}</p>}
        {borrado?.error && <p className="text-destructive">{borrado.error}</p>}
      </div>
    </li>
  );
}
