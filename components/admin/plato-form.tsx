"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { Categoria, PlatoFormState } from "@/lib/dishes/admin";

type Props = {
  accion: (prev: PlatoFormState, formData: FormData) => Promise<PlatoFormState>;
  categorias: Categoria[];
  inicial?: { name: string; description: string; price: string; category_id: string; available: boolean; image_url: string | null };
  textoBoton: string;
};

const inputClass =
  "rounded-md border border-input bg-background px-3 py-2 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive";

export function PlatoForm({ accion, categorias, inicial, textoBoton }: Props) {
  const [state, formAction, pending] = useActionState(accion, null);
  const v = state?.values;
  const fe = state?.fieldErrors ?? {};
  const disponible = v ? v.available === "on" : (inicial?.available ?? true);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 rounded-md bg-card p-4 text-card-foreground">
      <label className="flex flex-col gap-1">
        Nombre
        <input name="name" defaultValue={v?.name ?? inicial?.name} aria-invalid={fe.name ? true : undefined} className={inputClass} />
        {fe.name && <span className="text-sm text-destructive">{fe.name}</span>}
      </label>

      <label className="flex flex-col gap-1">
        Descripción
        <textarea name="description" rows={3} defaultValue={v?.description ?? inicial?.description} aria-invalid={fe.description ? true : undefined} className={inputClass} />
        {fe.description && <span className="text-sm text-destructive">{fe.description}</span>}
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          Precio
          <input name="price" inputMode="decimal" defaultValue={v?.price ?? inicial?.price} aria-invalid={fe.price ? true : undefined} className={inputClass} />
          {fe.price && <span className="text-sm text-destructive">{fe.price}</span>}
        </label>

        <label className="flex flex-col gap-1">
          Categoría
          <select name="category_id" defaultValue={v?.category_id ?? inicial?.category_id ?? ""} aria-invalid={fe.category_id ? true : undefined} className={inputClass}>
            <option value="" disabled>Elige una categoría</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          {fe.category_id && <span className="text-sm text-destructive">{fe.category_id}</span>}
        </label>
      </div>

      <label className="flex items-center gap-2">
        <input type="checkbox" name="available" defaultChecked={disponible} />
        Disponible en el menú
      </label>

      <div className="flex flex-col gap-1">
        <label htmlFor="imagen">Imagen (JPG, PNG o WEBP, máximo 2 MB){inicial?.image_url ? ". Déjala vacía para conservar la actual." : ""}</label>
        {inicial?.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={inicial.image_url}
            alt={`Imagen actual de ${inicial.name}`}
            loading="lazy"
            decoding="async"
            width={320}
            height={240}
            className="aspect-[4/3] w-48 rounded-md object-cover"
          />
        )}
        <input id="imagen" type="file" name="imagen" accept="image/jpeg,image/png,image/webp" />
        {fe.imagen && <span className="text-sm text-destructive">{fe.imagen}</span>}
      </div>

      {state?.error && <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{state.error}</p>}

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60">
          {pending ? "Guardando…" : textoBoton}
        </button>
        <Link href="/admin/platos" className="text-sm underline">Cancelar</Link>
      </div>
    </form>
  );
}
