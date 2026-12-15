import { Suspense } from "react";

import { ReservationsChart } from "@/components/admin/dashboard-chart";
import { obtenerDashboard, resolverRango } from "@/lib/admin/dashboard";
import { formatearFecha, hoyBogota, unico } from "@/lib/admin/reservas";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <header className="flex flex-col gap-1">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Panel de administración</p>
        <h1 className="text-2xl font-bold text-foreground">Resumen</h1>
        <p className="text-sm text-muted-foreground">Métricas operativas del restaurante con datos reales de Supabase.</p>
      </header>

      <Suspense fallback={<p className="text-muted-foreground">Cargando métricas…</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Contenido({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const rango = resolverRango(unico(params.desde), unico(params.hasta));
  const data = await obtenerDashboard(rango);
  const hoy = hoyBogota();

  return (
    <>
      <form method="get" className="flex flex-wrap items-end gap-3 rounded-lg border border-border bg-card p-4 text-card-foreground">
        <div>
          <label htmlFor="desde" className="text-sm font-medium">Desde</label>
          <input
            id="desde"
            name="desde"
            type="date"
            defaultValue={data.rango.desde}
            max={data.rango.hasta}
            className="mt-1 block rounded-md border border-input bg-background px-3 py-2 text-foreground"
          />
        </div>
        <div>
          <label htmlFor="hasta" className="text-sm font-medium">Hasta</label>
          <input
            id="hasta"
            name="hasta"
            type="date"
            defaultValue={data.rango.hasta}
            max={hoy}
            className="mt-1 block rounded-md border border-input bg-background px-3 py-2 text-foreground"
          />
        </div>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground">
          Aplicar filtro
        </button>
        <a href="/admin" className="rounded-md border border-input px-4 py-2 font-semibold text-foreground hover:bg-muted">
          Últimos 30 días
        </a>
        <p className="basis-full text-xs text-muted-foreground">
          Rango activo: {formatearFecha(data.rango.desde)} — {formatearFecha(data.rango.hasta)}. Las métricas de reservas y mensajes usan este rango; los platos muestran el estado actual del catálogo.
        </p>
      </form>

      <section aria-label="Métricas principales" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Reservas"
          value={data.reservas.total}
          detail={`${data.reservas.personas} ${data.reservas.personas === 1 ? "persona" : "personas"} en total`}
          tone="primary"
        />
        <MetricCard
          label="Pendientes"
          value={data.reservas.pendientes}
          detail="Reservas por confirmar"
          tone="warning"
        />
        <MetricCard
          label="Mensajes nuevos"
          value={data.mensajes.nuevos}
          detail={`${data.mensajes.total} mensajes en el rango`}
          tone="info"
        />
        <MetricCard
          label="Platos disponibles"
          value={data.platos.disponibles}
          detail={`${data.platos.total} platos en catálogo`}
          tone="success"
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <ReservationsChart serie={data.serie} rango={data.rango} />

        <section className="rounded-lg border border-border bg-card p-5 text-card-foreground">
          <h2 className="text-base font-semibold">Detalle por estado</h2>
          <p className="mt-1 text-sm text-muted-foreground">Desglose del rango seleccionado.</p>

          <div className="mt-5 space-y-5">
            <Breakdown
              title="Reservas"
              rows={[
                { label: "Confirmadas", value: data.reservas.confirmadas, color: "bg-primary" },
                { label: "Pendientes", value: data.reservas.pendientes, color: "bg-amber-500" },
                { label: "Canceladas", value: data.reservas.canceladas, color: "bg-destructive" },
              ]}
              total={data.reservas.total}
            />
            <Breakdown
              title="Mensajes"
              rows={[
                { label: "Nuevos", value: data.mensajes.nuevos, color: "bg-sky-500" },
                { label: "Atendidos", value: data.mensajes.atendidos, color: "bg-primary" },
              ]}
              total={data.mensajes.total}
            />
            <Breakdown
              title="Platos (catálogo actual)"
              rows={[
                { label: "Disponibles", value: data.platos.disponibles, color: "bg-primary" },
                { label: "No disponibles", value: data.platos.noDisponibles, color: "bg-muted-foreground" },
              ]}
              total={data.platos.total}
            />
          </div>
        </section>
      </div>
    </>
  );
}

type MetricTone = "primary" | "warning" | "info" | "success";

const TONE: Record<MetricTone, string> = {
  primary: "border-l-primary",
  warning: "border-l-amber-500",
  info: "border-l-sky-500",
  success: "border-l-emerald-600",
};

function MetricCard({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: number;
  detail: string;
  tone: MetricTone;
}) {
  return (
    <article className={`rounded-lg border border-border border-l-4 bg-card p-5 text-card-foreground ${TONE[tone]}`}>
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
    </article>
  );
}

function Breakdown({
  title,
  rows,
  total,
}: {
  title: string;
  rows: { label: string; value: number; color: string }[];
  total: number;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className="text-xs text-muted-foreground">Total: {total}</span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        {total > 0
          ? rows.map((row) => (
              <div
                key={row.label}
                className={row.color}
                style={{ width: `${(row.value / total) * 100}%` }}
                title={`${row.label}: ${row.value}`}
              />
            ))
          : <div className="w-full bg-muted" />}
      </div>
      <dl className="mt-2 space-y-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3 text-sm">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <span className={`inline-block h-2.5 w-2.5 rounded-full ${row.color}`} aria-hidden="true" />
              {row.label}
            </dt>
            <dd className="font-medium">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
