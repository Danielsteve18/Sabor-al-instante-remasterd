import type { Metadata } from "next";
import Link from "next/link";
import { listarPostsPublicos } from "@/lib/blog/posts";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Blog · Sabor al Instante" };

const POR_PAGINA = 6;

function fecha(iso: string | null) {
  return iso
    ? new Date(iso).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Bogota" })
    : "";
}

type Props = { searchParams: Promise<{ pagina?: string }> };

export default async function BlogPage({ searchParams }: Props) {
  const pagina = Math.max(1, Number.parseInt((await searchParams).pagina ?? "1", 10) || 1);
  const { posts, paginacion } = await listarPostsPublicos(pagina, POR_PAGINA);

  return (
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-8 px-4 py-10">
      <h1 className="text-3xl font-bold text-foreground">Blog</h1>

      {posts.length === 0 ? (
        <EmptyState tone="light" title="Todavía no hay publicaciones">
          Vuelve pronto: estamos preparando contenido nuevo.
        </EmptyState>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2">
          {posts.map((p) => (
            <li key={p.id} className="flex flex-col gap-2 rounded-md bg-card p-4 text-card-foreground">
              {p.cover_image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.cover_image_url}
                  alt={p.title}
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={450}
                  className="aspect-video w-full rounded-md object-cover"
                />
              )}
              <span className="text-sm text-muted-foreground">{fecha(p.published_at)}</span>
              <h2 className="text-xl font-semibold">
                <Link href={`/blog/${p.slug}`} className="hover:underline">{p.title}</Link>
              </h2>
              {p.excerpt && <p className="text-muted-foreground">{p.excerpt}</p>}
            </li>
          ))}
        </ul>
      )}

      {paginacion.totalPaginas > 1 && (
        <nav className="flex items-center justify-between text-sm" aria-label="Paginación">
          {pagina > 1 ? <Link href={`/blog?pagina=${pagina - 1}`} className="font-semibold text-primary underline underline-offset-2 hover:text-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive rounded">← Anteriores</Link> : <span />}
          <span className="text-muted-foreground">Página {pagina} de {paginacion.totalPaginas}</span>
          {pagina < paginacion.totalPaginas ? <Link href={`/blog?pagina=${pagina + 1}`} className="font-semibold text-primary underline underline-offset-2 hover:text-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive rounded">Siguientes →</Link> : <span />}
        </nav>
      )}
    </main>
  );
}
