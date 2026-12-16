import { Suspense } from "react";
import type { Metadata } from "next";

import { ReservationsChart } from "@/components/admin/dashboard-chart";
import { obtenerDashboard, resolverRango } from "@/lib/admin/dashboard";
import { formatearFecha, hoyBogota, unico } from "@/lib/admin/reservas";

export const metadata: Metadata = { title: "Resumen · Admin · Sabor al Instante" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<DashboardSkeleton />}>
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

  const fechaHoy = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Bogota",
  }).format(new Date());

  return (
    <>
      {/* Header con greeting */}
      <header className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:flex-row sm:items-end sm:justify-between sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {fechaHoy}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Resumen del restaurante</h1>
          <p className="text-sm text-muted-foreground">
            Métricas del {formatearFecha(rango.desde)} al {formatearFecha(rango.hasta)}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/reservas" className="inline-flex items-center rounded-lg border border-input bg-background px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted">
            Ver reservas
          </Link>
          <Link href="/admin/platos/nuevo" className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
            + Nuevo plato
          </Link>
        </div>
      </header>

      {/* Filtro de rango */}
      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="desde" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Desde</label>
          <input
            id="desde"
            name="desde"
            type="date"
            defaultValue={data.rango.desde}
            max={data.rango.hasta}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="hasta" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Hasta</label>
          <input
            id="hasta"
            name="hasta"
            type="date"
            defaultValue={data.rango.hasta}
            max={hoy}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div className="flex gap-2 self-end">
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
          >
            Aplicar
          </button>
          <a
            href="/admin"
            className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted"
          >
            Últimos 30 días
          </a>
        </div>
      </form>

      {/* KPI Cards */}
      <section aria-label="Métricas principales" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Reservas"
          value={data.reservas.total}
          detail={`${data.reservas.personas} ${data.reservas.personas === 1 ? "persona" : "personas"}`}
          tone="primary"
          icon={<IconCalendar />}
          href="/admin/reservas"
        />
        <MetricCard
          label="Pendientes"
          value={data.reservas.pendientes}
          detail="Por confirmar"
          tone="warning"
          icon={<IconClock />}
          href="/admin/reservas?estado=pendiente"
        />
        <MetricCard
          label="Mensajes nuevos"
          value={data.mensajes.nuevos}
          detail={`${data.mensajes.total} en el rango`}
          tone="info"
          icon={<IconMail />}
          href="/admin/mensajes"
        />
        <MetricCard
          label="Platos activos"
          value={data.platos.disponibles}
          detail={`${data.platos.total} en catálogo`}
          tone="success"
          icon={<IconDish />}
          href="/admin/platos"
        />
      </section>

      {/* Gráfico + Desglose */}
      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="min-w-0">
          <ReservationsChart serie={data.serie} rango={data.rango} />
        </div>

        <section className="min-w-0 rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold">Desglose del período</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatearFecha(rango.desde)} — {formatearFecha(rango.hasta)}
              </p>
            </div>
            <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
              {data.reservas.total + data.mensajes.total + data.platos.total} registros
            </span>
          </div>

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
              title="Platos"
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

// ── Tipos ──────────────────────────────────────────────────────────────────

type MetricTone = "primary" | "warning" | "info" | "success";

const TONE: Record<MetricTone, { border: string; value: string; bg: string }> = {
  primary: { border: "border-t-primary",    value: "text-primary",   bg: "bg-primary/10"   },
  warning: { border: "border-t-amber-500",  value: "text-amber-500", bg: "bg-amber-500/10" },
  info:    { border: "border-t-sky-500",    value: "text-sky-500",   bg: "bg-sky-500/10"   },
  success: { border: "border-t-emerald-600",value: "text-emerald-600",bg:"bg-emerald-600/10"},
};

// ── MetricCard ─────────────────────────────────────────────────────────────

import Link from "next/link";

function MetricCard({
  label,
  value,
  detail,
  tone,
  icon,
  href,
}: {
  label: string;
  value: number;
  detail: string;
  tone: MetricTone;
  icon: React.ReactNode;
  href: string;
}) {
  const t = TONE[tone];
  return (
    <Link
      href={href}
      className={`group relative overflow-hidden rounded-xl border border-border border-t-4 bg-card p-5 text-card-foreground transition hover:shadow-md ${t.border}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
          <p className={`mt-2 text-4xl font-extrabold tabular-nums tracking-tight ${t.value}`}>
            {value}
          </p>
          <p className="mt-1.5 text-xs text-muted-foreground">{detail}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${t.bg}`}>
          <span className={t.value}>{icon}</span>
        </div>
      </div>
    </Link>
  );
}

// ── Breakdown ──────────────────────────────────────────────────────────────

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
        {total > 0 ? (
          rows.map((row) => (
            <div
              key={row.label}
              className={row.color}
              style={{ width: `${(row.value / total) * 100}%` }}
              title={`${row.label}: ${row.value}`}
            />
          ))
        ) : (
          <div className="w-full bg-muted" />
        )}
      </div>
      <dl className="mt-2 space-y-1">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${row.color}`} aria-hidden="true" />
              <dt className="text-muted-foreground">{row.label}</dt>
            </div>
            <dd className="font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// ── Skeleton ───────────────────────────────────────────────────────────────

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse" aria-hidden="true">
      <div className="h-8 w-48 rounded-lg bg-muted" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0,1,2,3].map((i) => (
          <div key={i} className="h-28 rounded-xl border border-border bg-muted" />
        ))}
      </div>
      <div className="h-64 rounded-xl border border-border bg-muted" />
    </div>
  );
}

// ── Iconos inline ──────────────────────────────────────────────────────────

function Ico({ children }: { children: React.ReactNode }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
      aria-hidden="true" className="h-5 w-5">
      {children}
    </svg>
  );
}
const IconCalendar = () => <Ico><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></Ico>;
const IconClock    = () => <Ico><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 15.5"/></Ico>;
const IconMail     = () => <Ico><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></Ico>;
const IconDish     = () => <Ico><circle cx="12" cy="12" r="9"/><path d="M5.5 11Q12 5.5 18.5 11"/><circle cx="12" cy="12" r="2"/></Ico>;
