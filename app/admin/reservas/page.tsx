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
    <main className="mx-auto flex min-h-screen max-w-4xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <Link href="/admin" className="text-sm font-semibold text-primary underline">
          ← Panel de administración
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Reservas</h1>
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
  // Sin fecha: de hoy en adelante. Con fecha: solo ese día (sirve también para ver días pasados).
  consulta = fecha ? consulta.eq("reserved_date", fecha) : consulta.gte("reserved_date", hoyBogota());
  if (estado) consulta = consulta.eq("status", estado);

  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron leer las reservas: ${error.message}`);
  const reservas = data ?? [];

  // Nombre del cliente con cuenta (reservations.user_id apunta a auth.users, no a profiles).
  const ids = [...new Set(reservas.map((r) => r.user_id).filter((v): v is string => !!v))];
  const nombres = new Map<string, string>();
  if (ids.length > 0) {
    const { data: perfiles } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", ids);
    for (const p of perfiles ?? []) nombres.set(p.id, p.full_name || "");
  }

  // Ruta con filtros a la que se vuelve después de confirmar o cancelar.
  const filtros = new URLSearchParams();
  if (fecha) filtros.set("fecha", fecha);
  if (estado) filtros.set("estado", estado);
  const query = filtros.toString();
  const volver = `/admin/reservas${query ? `?${query}` : ""}`;

  return (
    <>
      {aviso.ok && (
        <p role="status" className="rounded-md border border-border bg-card px-4 py-3 text-card-foreground">
          {aviso.ok}
        </p>
      )}
      {aviso.error && (
        <p role="alert" className="rounded-md border border-destructive px-4 py-3 text-destructive">
          {aviso.error}
        </p>
      )}

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground"
      >
        <div>
          <label htmlFor="filtro-fecha" className="text-sm font-medium">
            Fecha
          </label>
          <input
            id="filtro-fecha"
            name="fecha"
            type="date"
            defaultValue={fecha}
            className="mt-1 block rounded-md border border-input bg-background px-3 py-2 text-foreground"
          />
        </div>
        <div>
          <label htmlFor="filtro-estado" className="text-sm font-medium">
            Estado
          </label>
          <select
            id="filtro-estado"
            name="estado"
            defaultValue={estado ?? ""}
            className="mt-1 block rounded-md border border-input bg-background px-3 py-2 text-foreground"
          >
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e} value={e}>
                {ETIQUETA_ESTADO[e]}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground"
        >
          Filtrar
        </button>
        {(fecha || estado) && (
          <Link
            href="/admin/reservas"
            className="rounded-md border border-input px-4 py-2 font-semibold text-foreground hover:bg-muted"
          >
            Limpiar
          </Link>
        )}
      </form>

      <p className="text-sm text-muted-foreground">
        {fecha
          ? `Reservas del ${formatearFecha(fecha)}`
          : "Reservas de hoy en adelante (elige una fecha para ver otro día)"}
        {estado ? ` · ${ETIQUETA_ESTADO[estado].toLowerCase()}s` : ""} · {reservas.length}{" "}
        {reservas.length === 1 ? "resultado" : "resultados"}
        {reservas.length === LIMITE ? ` (máximo ${LIMITE}; afina los filtros)` : ""}
      </p>

      {reservas.length === 0 ? (
        <EmptyState tone="light" title="No hay reservas">
          No hay reservas con estos filtros. Prueba con otra fecha o quita alguno.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {reservas.map((r) => {
            const nombre =
              r.guest_name || (r.user_id ? nombres.get(r.user_id) : "") || "Sin nombre";
            return (
              <li
                key={r.id}
                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <p className="font-semibold">
                    {formatearHora(r.reserved_time)} · {r.people}{" "}
                    {r.people === 1 ? "persona" : "personas"}
                    <EstadoBadge status={r.status as ReservationStatus} />
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {fecha ? nombre : `${formatearFecha(r.reserved_date)} · ${nombre}`}
                    {r.user_id ? "" : " (invitado)"}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href={`/admin/reservas/${r.id}?volver=${encodeURIComponent(volver)}`}
                    className="text-sm font-semibold text-primary underline"
                  >
                    Ver detalle
                  </Link>
                  <ReservaAcciones id={r.id} status={r.status as ReservationStatus} volver={volver} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function EstadoBadge({ status }: { status: ReservationStatus }) {
  const estilo =
    status === "confirmada"
      ? "border-primary text-foreground"
      : status === "cancelada"
        ? "border-destructive text-destructive"
        : "border-input text-muted-foreground";
  return (
    <span className={`ml-2 rounded-full border px-2 py-0.5 text-xs font-medium ${estilo}`}>
      {ETIQUETA_ESTADO[status]}
    </span>
  );
}
