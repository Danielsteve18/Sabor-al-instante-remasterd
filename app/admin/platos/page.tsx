import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { esAdmin, listarPlatos } from "@/lib/dishes/admin";
import { EliminarPlato } from "@/components/admin/eliminar-plato";

export const metadata: Metadata = { title: "Platos · Admin" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminPlatosPage({ searchParams }: Props) {
  if (!(await esAdmin())) redirect("/login?next=/admin/platos");
  const params = await searchParams;
  const ok = typeof params.ok === "string" ? params.ok : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;
  const q = typeof params.q === "string" ? params.q.trim().toLowerCase() : "";
  const cat = typeof params.cat === "string" ? params.cat : "";
  const estado = typeof params.estado === "string" ? params.estado : "";

  const todos = await listarPlatos();
  const categorias = [...new Map(todos.map((p) => [p.categories?.name ?? "Sin categoría", p.categories?.name ?? "Sin categoría"])).values()].sort();

  const platos = todos.filter((p) => {
    const coincideNombre = !q || p.name.toLowerCase().includes(q);
    const coincideCat = !cat || (p.categories?.name ?? "") === cat;
    const coincideEstado = !estado || (estado === "disponible" ? p.available : !p.available);
    return coincideNombre && coincideCat && coincideEstado;
  });

  const disponibles = todos.filter((p) => p.available).length;

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="text-sm font-semibold text-primary underline underline-offset-2">
        ← Panel de administración
      </Link>
      <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Catálogo</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Platos</h1>
          <p className="text-sm text-muted-foreground">
            {todos.length} en catálogo · {disponibles} disponibles
          </p>
        </div>
        <Link
          href="/admin/platos/nuevo"
          className="inline-flex shrink-0 items-center self-start rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 sm:self-auto"
        >
          + Nuevo plato
        </Link>
      </header>

      {/* Filtros */}
      <form method="get" className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground">
        <div className="flex min-w-[180px] flex-1 flex-col gap-1">
          <label htmlFor="q" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Buscar</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Nombre del plato…"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="cat" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Categoría</label>
          <select
            id="cat"
            name="cat"
            defaultValue={cat}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">Todas</option>
            {categorias.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="estado" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Estado</label>
          <select
            id="estado"
            name="estado"
            defaultValue={estado}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">Todos</option>
            <option value="disponible">Disponibles</option>
            <option value="no-disponible">No disponibles</option>
          </select>
        </div>
        <div className="flex gap-2 self-end">
          <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
            Filtrar
          </button>
          {(q || cat || estado) && (
            <Link href="/admin/platos" className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted">
              Limpiar
            </Link>
          )}
        </div>
      </form>

      {ok && <p role="status" className="rounded-lg border border-border bg-card px-4 py-3 text-sm text-card-foreground">{ok}</p>}
      {error && <p role="alert" className="rounded-lg border border-destructive bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}

      <p className="text-sm text-muted-foreground">
        {platos.length} {platos.length === 1 ? "resultado" : "resultados"}
        {(q || cat || estado) ? " (filtrado)" : ""}
      </p>

      {platos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
          <p className="font-semibold text-foreground">No hay platos con estos filtros</p>
          <p className="mt-1 text-sm text-muted-foreground">Prueba quitando algún filtro.</p>
        </div>
      ) : (
        <section aria-label="Catálogo de platos" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {platos.map((p) => (
            <article
              key={p.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground transition hover:shadow-md"
            >
              <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                {p.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image_url}
                    alt={`Foto de ${p.name}`}
                    loading="lazy"
                    decoding="async"
                    width={640}
                    height={360}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Sin imagen
                  </div>
                )}
                <span
                  className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide shadow-sm ${
                    p.available
                      ? "bg-primary text-primary-foreground"
                      : "bg-background/90 text-muted-foreground border border-border"
                  }`}
                >
                  {p.available ? "Disponible" : "No disponible"}
                </span>
              </div>

              <div className="flex flex-1 flex-col gap-1 p-4">
                <h2 className="font-bold leading-snug">{p.name}</h2>
                <p className="text-sm text-muted-foreground">{p.categories?.name ?? "Sin categoría"}</p>
                <p className="mt-1 text-base font-extrabold tabular-nums text-primary">
                  ${Number(p.price).toLocaleString("es-CO")}
                </p>
                <div className="mt-auto flex items-center gap-4 pt-3">
                  <Link
                    href={`/admin/platos/${p.id}`}
                    className="text-sm font-semibold text-primary underline underline-offset-2 hover:no-underline"
                  >
                    Editar
                  </Link>
                  <EliminarPlato id={p.id} nombre={p.name} />
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
