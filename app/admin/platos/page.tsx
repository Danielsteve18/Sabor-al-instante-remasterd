import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { esAdmin, listarPlatos } from "@/lib/dishes/admin";
import { EliminarPlato } from "@/components/admin/eliminar-plato";

export const metadata: Metadata = { title: "Platos · Admin" };

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

export default async function AdminPlatosPage({ searchParams }: Props) {
  if (!(await esAdmin())) redirect("/login?next=/admin/platos");
  const { ok, error } = await searchParams;
  const platos = await listarPlatos();

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-foreground">Platos ({platos.length})</h1>
        <Link href="/admin/platos/nuevo" className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">+ Nuevo plato</Link>
      </div>

      {ok && <p role="status" className="rounded-md bg-card p-3 text-sm text-card-foreground">{ok}</p>}
      {error && <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{error}</p>}

      <ul className="flex flex-col gap-3">
        {platos.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-md bg-card p-3 text-card-foreground">
            {p.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.image_url} alt="" className="h-16 w-20 rounded-md object-cover" />
            ) : (
              <div className="flex h-16 w-20 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">Sin imagen</div>
            )}
            <div className="flex min-w-48 flex-1 flex-col">
              <span className="font-semibold">{p.name}</span>
              <span className="text-sm text-muted-foreground">{p.categories?.name ?? "Sin categoría"} · ${Number(p.price).toFixed(2)}</span>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${p.available ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
              {p.available ? "Disponible" : "No disponible"}
            </span>
            <Link href={`/admin/platos/${p.id}`} className="text-sm font-semibold underline">Editar</Link>
            <EliminarPlato id={p.id} nombre={p.name} />
          </li>
        ))}
      </ul>
    </main>
  );
}
