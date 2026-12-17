import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/EmptyState";
import { OfertaCrearForm } from "@/components/admin/OfertaCrearForm";
import { OfertaAcciones } from "@/components/admin/OfertaAcciones";
import { listarOfertas, MAX_DIAS_ADELANTE } from "@/lib/offers/admin";
import { todayInRestaurantTimeZone } from "@/lib/queries/offers";
import { formatearFecha } from "@/lib/admin/reservas";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Ofertas · Admin · Sabor al Instante" };

type Oferta = {
  id: number;
  dish_id: number;
  offer_date: string;
  offer_price: number | null;
  note: string | null;
  active: boolean;
  dish: { id: number; name: string; price: number } | null;
};

function sumarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Panel de ofertas diarias (SAB-43): programar, activar/desactivar y eliminar. */
export default async function AdminOfertasPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireStaff("/admin/ofertas");
  const params = await searchParams;
  const verPasadas = params.ver === "pasadas";

  const hoy = todayInRestaurantTimeZone();
  const limite = sumarDias(hoy, MAX_DIAS_ADELANTE);

  const supabase = await createClient();
  const [resultado, platosRes] = await Promise.all([
    listarOfertas(verPasadas ? { hasta: sumarDias(hoy, -1) } : { desde: hoy }),
    supabase.from("dishes").select("id, name, price").eq("available", true).order("name"),
  ]);
  if (!resultado.ok) throw new Error(resultado.error ?? "No se pudieron cargar las ofertas.");
  if (platosRes.error) throw new Error(`No se pudieron cargar los platos: ${platosRes.error.message}`);

  const ofertas = (resultado.data as unknown as Oferta[]).slice();
  // Próximas: de la más cercana a la más lejana. Pasadas: de la más reciente hacia atrás.
  if (!verPasadas) ofertas.sort((a, b) => a.offer_date.localeCompare(b.offer_date) || a.id - b.id);
  const platos = (platosRes.data ?? []).map((p) => ({ id: p.id, name: p.name, price: Number(p.price) }));
  const deHoy = ofertas.filter((o) => o.offer_date === hoy && o.active).length;

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="text-sm font-semibold text-primary underline underline-offset-2">
        ← Panel de administración
      </Link>

      <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Catálogo</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Ofertas diarias</h1>
          <p className="text-sm text-muted-foreground">
            Programa las ofertas que aparecen en la página de inicio. Solo se muestran las activas del día.
            {!verPasadas && (
              <>
                {" "}Hoy hay <span className="font-medium text-primary">{deHoy} activa{deHoy === 1 ? "" : "s"}</span>.
              </>
            )}
          </p>
        </div>
        <nav aria-label="Filtrar ofertas" className="flex gap-2 text-sm">
          <Link
            href="/admin/ofertas"
            aria-current={!verPasadas ? "page" : undefined}
            className={`rounded-md px-3 py-2 font-semibold ${!verPasadas ? "bg-primary text-primary-foreground" : "border border-input text-muted-foreground hover:bg-muted"}`}
          >
            Próximas
          </Link>
          <Link
            href="/admin/ofertas?ver=pasadas"
            aria-current={verPasadas ? "page" : undefined}
            className={`rounded-md px-3 py-2 font-semibold ${verPasadas ? "bg-primary text-primary-foreground" : "border border-input text-muted-foreground hover:bg-muted"}`}
          >
            Pasadas
          </Link>
        </nav>
      </header>

      {!verPasadas && (
        <section aria-labelledby="nueva-oferta" className="flex flex-col gap-3">
          <h2 id="nueva-oferta" className="text-lg font-semibold text-foreground">
            Nueva oferta
          </h2>
          <OfertaCrearForm platos={platos} hoy={hoy} limite={limite} />
        </section>
      )}

      <section aria-labelledby="lista-ofertas" className="flex flex-col gap-3">
        <h2 id="lista-ofertas" className="text-lg font-semibold text-foreground">
          {verPasadas ? "Ofertas pasadas" : "Ofertas programadas"} · {ofertas.length}
        </h2>

        {ofertas.length === 0 ? (
          <EmptyState tone="light" title={verPasadas ? "Sin ofertas pasadas" : "No hay ofertas programadas"}>
            {verPasadas
              ? "Todavía no hay ofertas anteriores a hoy."
              : "Programa una oferta con el formulario de arriba para que aparezca en la página de inicio."}
          </EmptyState>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/60 text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-semibold">Fecha</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Plato</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Precio</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                  {!verPasadas && <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {ofertas.map((o) => (
                  <tr
                    key={o.id}
                    className="border-b border-border bg-card text-card-foreground transition-colors last:border-0 hover:bg-muted/40"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold">{formatearFecha(o.offer_date)}</p>
                      {o.offer_date === hoy && <p className="text-xs text-primary">Hoy</p>}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold">{o.dish?.name ?? `Plato #${o.dish_id}`}</p>
                      {o.note && <p className="mt-0.5 text-xs text-muted-foreground">{o.note}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold">${o.offer_price ?? "—"}</span>
                      {o.dish && (
                        <span className="ml-2 text-xs text-muted-foreground line-through">${o.dish.price}</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          o.active ? "bg-primary text-primary-foreground" : "border border-input text-muted-foreground"
                        }`}
                      >
                        {o.active ? "Activa" : "Inactiva"}
                      </span>
                    </td>
                    {!verPasadas && (
                      <td className="px-4 py-3 text-right">
                        <OfertaAcciones id={o.id} activa={o.active} />
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
