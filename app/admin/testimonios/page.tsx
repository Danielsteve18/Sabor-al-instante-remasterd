import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/EmptyState";
import { AprobacionTestimonio } from "@/components/admin/AprobacionTestimonio";
import { formatearCreada } from "@/lib/admin/reservas";

export const metadata: Metadata = { title: "Testimonios · Admin · Sabor al Instante" };

type Testimonio = {
  id: number;
  author_name: string;
  content: string;
  rating: number;
  approved: boolean;
  created_at: string;
};

export default async function AdminTestimoniosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff("/admin/testimonios");
  const params = await searchParams;
  const estadoParam = String(params.estado ?? "");
  const supabase = await createClient();

  let q = supabase
    .from("testimonials")
    .select("id, author_name, content, rating, approved, created_at")
    .order("created_at", { ascending: false });
  if (estadoParam === "aprobado") q = q.eq("approved", true);
  if (estadoParam === "pendiente") q = q.eq("approved", false);

  const { data, error } = await q;
  if (error) throw new Error(`No se pudieron cargar los testimonios: ${error.message}`);
  const testimonios = (data ?? []) as Testimonio[];

  const aprobados = testimonios.filter((t) => t.approved).length;
  const pendientes = testimonios.filter((t) => !t.approved).length;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="text-sm font-semibold text-primary underline underline-offset-2">
        ← Panel de administración
      </Link>
      <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Contenido</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Testimonios</h1>
          <p className="text-sm text-muted-foreground">
            {testimonios.length} en total ·{" "}
            <span className="font-medium text-primary">{aprobados} aprobados</span>
            {pendientes > 0 && (
              <> · <span className="font-medium text-amber-500">{pendientes} pendientes</span></>
            )}
          </p>
        </div>
        <form method="get" className="flex items-center gap-2">
          <select
            name="estado"
            defaultValue={estadoParam}
            className="rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
            aria-label="Filtrar por estado"
          >
            <option value="">Todos</option>
            <option value="aprobado">Aprobados</option>
            <option value="pendiente">Pendientes</option>
          </select>
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Filtrar
          </button>
        </form>
      </header>

      {testimonios.length === 0 ? (
        <EmptyState tone="light" title="No hay testimonios">
          No hay testimonios{estadoParam === "aprobado" ? " aprobados" : estadoParam === "pendiente" ? " pendientes" : ""} todavía.
        </EmptyState>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/60 text-muted-foreground">
                <th scope="col" className="px-4 py-3 font-semibold">Autor</th>
                <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">Rating</th>
                <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">Fecha</th>
                <th scope="col" className="px-4 py-3 text-right font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody>
              {testimonios.map((t) => (
                <tr key={t.id} className="border-b border-border bg-card text-card-foreground transition-colors last:border-0 hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{t.author_name}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{t.content}</p>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <span className="text-amber-500">{"★".repeat(t.rating)}{"☆".repeat(5 - t.rating)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        t.approved
                          ? "bg-primary text-primary-foreground"
                          : "border border-amber-500 text-amber-600"
                      }`}
                    >
                      {t.approved ? "Aprobado" : "Pendiente"}
                    </span>
                  </td>
                  <td className="hidden px-4 py-3 text-muted-foreground md:table-cell">
                    {formatearCreada(t.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <AprobacionTestimonio id={t.id} aprobado={t.approved} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
