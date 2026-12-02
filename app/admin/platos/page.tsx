import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { subirImagen } from "./actions";

export const metadata: Metadata = { title: "Imágenes de platos · Admin" };

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

export default async function AdminPlatosPage({ searchParams }: Props) {
  const { ok, error } = await searchParams;
  const supabase = await createClient();
  const { data: platos } = await supabase.from("dishes").select("id, name, image_url").order("id");

  return (
    <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-bold text-foreground">Imágenes de platos</h1>

      {error && (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{error}</p>
      )}
      {ok && (
        <p role="status" className="rounded-md bg-card p-3 text-sm text-card-foreground">
          Imagen actualizada para el plato #{ok}.
        </p>
      )}

      <form action={subirImagen} className="flex flex-col gap-4 rounded-md bg-card p-4 text-card-foreground">
        <label className="flex flex-col gap-1">
          Plato
          <select name="dish_id" required className="rounded-md border border-input bg-background px-3 py-2">
            {platos?.map((p) => (
              <option key={p.id} value={p.id}>#{p.id} · {p.name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          Imagen (JPG, PNG o WEBP, máximo 2 MB)
          <input type="file" name="imagen" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">
          Subir imagen
        </button>
      </form>

      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {platos?.map((p) => (
          <li key={p.id} className="flex flex-col gap-1 text-sm">
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt={p.name} className="aspect-[4/3] w-full rounded-md object-cover" />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center rounded-md bg-muted text-muted-foreground">Sin imagen</div>
            )}
            <span className="text-foreground">#{p.id} · {p.name}</span>
          </li>
        ))}
      </ul>
    </main>
  );
}
