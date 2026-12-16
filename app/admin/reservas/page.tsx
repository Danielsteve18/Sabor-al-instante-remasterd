import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ReservaAcciones } from "@/components/admin/ReservaAcciones";
import {
  AVISOS_ERROR,
  AVISOS_OK,
  ESTADOS,
  ETIQUETA_ESTADO,
  esEstado,
  esFecha,
  formatearFecha,
  formatearHora,
  hoyBogota,
  unico,
} from "@/lib/admin/reservas";
import { createClient } from "@/lib/supabase/server";
import type { ReservationStatus } from "@/types/database";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Reservas · Admin · Sabor al Instante" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const LIMITE = 200;

export default function ReservasAdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="text-sm font-semibold text-primary underline underline-offset-2">
        ← Panel de administración
      </Link>
      <header className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Operación</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Reservas</h1>
          <p className="text-sm text-muted-foreground">Gestiona las reservas de clientes e invitados.</p>
        </div>
      </header>
      <Suspense fallback={<p className="text-muted-foreground">Cargando reservas…</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Contenido({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const fechaParam = unico(params.fecha);
  const estadoParam = unico(params.estado);
  const fecha = esFecha(fechaParam) ? fechaParam : undefined;
  const estado = esEstado(estadoParam) ? estadoParam : undefined;
  const aviso = {
    ok: AVISOS_OK[unico(params.ok) ?? ""],
    error: AVISOS_ERROR[unico(params.error) ?? ""],
  };

  const supabase = await createClient();
  let consulta = supabase
    .from("reservations")
    .select("id, user_id, guest_name, guest_phone, reserved_date, reserved_time, people, status")
    .order("reserved_date", { ascending: true })
    .order("reserved_time", { ascending: true })
    .limit(LIMITE);
  consulta = fecha ? consulta.eq("reserved_date", fecha) : consulta.gte("reserved_date", hoyBogota());
  if (estado) consulta.eq("status", estado);

  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron leer las reservas: ${error.message}`);
  const reservas = data ?? [];

  const ids = [...new Set(reservas.map((r) => r.user_id).filter((v): v is string => !!v))];
  const nombres = new Map<string, string>();
  if (ids.length > 0) {
    const { data: perfiles } = await supabase.from("profiles").select("id, full_name").in("id", ids);
    for (const p of perfiles ?? []) nombres.set(p.id, p.full_name || "");
  }

  const filtros = new URLSearchParams();
  if (fecha) filtros.set("fecha", fecha);
  if (estado) filtros.set("estado", estado);
  const query = filtros.toString();
  const volver = `/admin/reservas${query ? `?${query}` : ""}`;

  return (
    <>
      {aviso.ok && (
        <p role="status" className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-3 text-sm text-foreground">
          {aviso.ok}
        </p>
      )}
      {aviso.error && (
        <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
          {aviso.error}
        </p>
      )}

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="filtro-fecha" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fecha</label>
          <input
            id="filtro-fecha"
            name="fecha"
            type="date"
            defaultValue={fecha}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="filtro-estado" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Estado</label>
          <select
            id="filtro-estado"
            name="estado"
            defaultValue={estado ?? ""}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>{ETIQUETA_ESTADO[e]}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2 self-end">
          <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
            Filtrar
          </button>
          {(fecha || estado) && (
            <Link href="/admin/reservas" className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted">
              Limpiar
            </Link>
          )}
        </div>
      </form>

      <p className="text-sm text-muted-foreground">
        {fecha ? `Reservas del ${formatearFecha(fecha)}` : "Reservas de hoy en adelante"}
        {estado ? ` · ${ETIQUETA_ESTADO[estado].toLowerCase()}s` : ""} · <strong>{reservas.length}</strong>{" "}
        {reservas.length === 1 ? "resultado" : "resultados"}
        {reservas.length === LIMITE ? ` (máximo ${LIMITE})` : ""}
      </p>

      {reservas.length === 0 ? (
        <EmptyState tone="light" title="No hay reservas">
          No hay reservas con estos filtros. Prueba con otra fecha o quita alguno.
        </EmptyState>
      ) : (
        <>
          <div className="space-y-3 sm:hidden">
            {reservas.map((r) => {
              const nombre = r.guest_name || (r.user_id ? nombres.get(r.user_id) : "") || "Sin nombre";
              return (
                <article key={r.id} className="rounded-xl border border-border bg-card p-4 text-card-foreground shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-base font-semibold text-foreground">{formatearHora(r.reserved_time)}</p>
                      <p className="text-xs text-muted-foreground">{formatearFecha(r.reserved_date)}</p>
                    </div>
                    <EstadoBadge status={r.status as ReservationStatus} />
                  </div>

                  <div className="mt-3 space-y-1 text-sm">
                    <p className="font-medium text-foreground">{nombre}</p>
                    <p className="text-muted-foreground">
                      {r.people} {r.people === 1 ? "persona" : "personas"}{!r.user_id ? " · Invitado" : ""}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border pt-3">
                    <Link
                      href={`/admin/reservas/${r.id}?volver=${encodeURIComponent(volver)}`}
                      className="text-sm font-semibold text-primary underline underline-offset-2 hover:no-underline"
                    >
                      Ver detalle
                    </Link>
                    <ReservaAcciones id={r.id} status={r.status as ReservationStatus} volver={volver} />
                  </div>
                </article>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto rounded-xl border border-border sm:block">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/60 text-muted-foreground">
                  <th scope="col" className="px-4 py-3 font-semibold">Fecha / Hora</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Cliente</th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">Personas</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Estado</th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {reservas.map((r) => {
                  const nombre = r.guest_name || (r.user_id ? nombres.get(r.user_id) : "") || "Sin nombre";
                  return (
                    <tr key={r.id} className="border-b border-border bg-card text-card-foreground transition-colors last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3">
                        <p className="font-semibold">{formatearHora(r.reserved_time)}</p>
                        <p className="text-xs text-muted-foreground">{formatearFecha(r.reserved_date)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{nombre}</p>
                        {!r.user_id && <p className="text-xs text-muted-foreground">Invitado</p>}
                      </td>
                      <td className="hidden px-4 py-3 tabular-nums sm:table-cell">
                        {r.people} {r.people === 1 ? "persona" : "personas"}
                      </td>
                      <td className="px-4 py-3">
                        <EstadoBadge status={r.status as ReservationStatus} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center justify-end gap-3">
                          <Link
                            href={`/admin/reservas/${r.id}?volver=${encodeURIComponent(volver)}`}
                            className="text-xs font-semibold text-primary underline underline-offset-2 hover:no-underline"
                          >
                            Ver
                          </Link>
                          <ReservaAcciones id={r.id} status={r.status as ReservationStatus} volver={volver} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function EstadoBadge({ status }: { status: ReservationStatus }) {
  const estilos: Record<ReservationStatus, string> = {
    confirmada: "bg-primary/15 text-primary border-primary/30",
    pendiente:  "bg-amber-500/10 text-amber-600 border-amber-500/30",
    cancelada:  "bg-destructive/10 text-destructive border-destructive/30",
  };
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${estilos[status]}`}>
      {ETIQUETA_ESTADO[status]}
    </span>
  );
}
