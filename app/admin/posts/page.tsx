import type { Metadata } from "next";
import Link from "next/link";
import { listarPostsAdmin } from "@/lib/blog/posts";
import { formatearFecha } from "@/lib/admin/reservas";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Blog · Admin · Sabor al Instante" };

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const pagina = Math.max(1, parseInt(String(params.pagina ?? "1"), 10) || 1);
  const estadoParam = String(params.estado ?? "");
  const estado = estadoParam === "publicado" || estadoParam === "borrador" ? estadoParam : undefined;

  const r = await listarPostsAdmin({ pagina, tamano: 20, estado: estado as "publicado" | "borrador" | undefined });
  const posts = r.ok ? r.posts : [];
  const paginacion = r.ok ? r.paginacion : { pagina: 1, tamano: 20, total: 0, totalPaginas: 1 };

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="text-sm font-semibold text-primary underline underline-offset-2">
        ← Panel de administración
      </Link>
      <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Contenido</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Blog</h1>
          <p className="text-sm text-muted-foreground">
            Artículos del blog público. {paginacion.total} {paginacion.total === 1 ? "artículo" : "artículos"} en total.
          </p>
        </div>
        <form method="get" className="flex items-center gap-2">
          <label htmlFor="filtro-estado" className="text-sm font-medium text-foreground">
            Estado
          </label>
          <select
            id="filtro-estado"
            name="estado"
            defaultValue={estado ?? ""}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">Todos</option>
            <option value="publicado">Publicados</option>
            <option value="borrador">Borradores</option>
          </select>
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Filtrar
          </button>
        </form>
      </header>

      {posts.length === 0 ? (
        <EmptyState tone="light" title="No hay artículos">
         Todavía no hay artículos{estado ? ` ${estado === "publicado" ? "publicados" : "en borrador"}` : ""}. Cuando publiques el primero, aparecerá aquí.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-semibold">Título</th>
                <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">Fecha</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-b border-border bg-card text-card-foreground transition-colors last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{p.title}</p>
                    {p.excerpt && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{p.excerpt}</p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        p.published
                          ? "bg-primary text-primary-foreground"
                          : "border border-input text-muted-foreground"
                      }`}
                    >
                      {p.published ? "Publicado" : "Borrador"}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    {p.published_at ? formatearFecha(p.published_at) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/blog/${p.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-primary underline underline-offset-2 hover:no-underline"
                    >
                      Ver
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {paginacion.totalPaginas > 1 && (
        <nav className="flex items-center justify-between text-sm" aria-label="Paginación">
          {pagina > 1 ? (
            <Link
              href={`/admin/posts?pagina=${pagina - 1}${estado ? `&estado=${estado}` : ""}`}
              className="font-semibold text-primary underline underline-offset-2"
            >
              ← Anterior
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground">
            Página {pagina} de {paginacion.totalPaginas}
          </span>
          {pagina < paginacion.totalPaginas ? (
            <Link
              href={`/admin/posts?pagina=${pagina + 1}${estado ? `&estado=${estado}` : ""}`}
              className="font-semibold text-primary underline underline-offset-2"
            >
              Siguiente →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </main>
  );
}
