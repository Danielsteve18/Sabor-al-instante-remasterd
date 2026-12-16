import type { Metadata } from "next";
import { requireUser } from "@/lib/supabase/server";
import { listarMisReservas, MIN_HORAS_CANCELACION } from "@/lib/reservations/mine";
import { cancelar } from "./actions";
import { EmptyState } from "@/components/ui/EmptyState";
import Link from "next/link";

export const metadata: Metadata = { title: "Mis reservas · Sabor al Instante" };

const ESTILO_ESTADO: Record<string, string> = {
  pendiente: "bg-secondary text-secondary-foreground",
  confirmada: "bg-primary text-primary-foreground",
  cancelada: "bg-muted text-muted-foreground",
};

function fechaLarga(fecha: string) {
  return new Date(`${fecha}T12:00:00Z`).toLocaleDateString("es-CO", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
}

type Props = { searchParams: Promise<{ ok?: string; error?: string }> };

export default async function MisReservasPage({ searchParams }: Props) {
  await requireUser("/cuenta/reservas");
  const { ok, error } = await searchParams;
  const reservas = await listarMisReservas();

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold text-foreground">Mis reservas</h1>
        <p className="text-muted-foreground">
          Puedes cancelar una reserva pendiente hasta {MIN_HORAS_CANCELACION} horas antes.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">{error}</p>
      )}
      {ok && (
        <p role="status" className="rounded-md bg-card p-3 text-sm text-card-foreground">Reserva cancelada.</p>
      )}

      {reservas.length === 0 ? (
        <EmptyState
          tone="light"
          title="Aún no tienes reservas"
          action={
            <Link
              href="/reservar"
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition duration-300 hover:opacity-90 active:scale-[0.98]"
            >
              Reservar una mesa
            </Link>
          }
        >
          Cuando reserves una mesa, la verás aquí.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {reservas.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-card p-4 text-card-foreground">
              <div className="flex flex-col">
                <span className="font-semibold capitalize">{fechaLarga(r.reserved_date)}</span>
                <span className="text-sm text-muted-foreground">
                  {r.reserved_time.slice(0, 5)} · {r.people} {r.people === 1 ? "persona" : "personas"} · #{r.id}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${ESTILO_ESTADO[r.status] ?? ""}`}>
                  {r.status}
                </span>
                {r.puedeCancelar ? (
                  <form action={cancelar}>
                    <input type="hidden" name="id" value={r.id} />
                    <button type="submit" className="rounded-md border border-destructive px-3 py-1 text-sm font-semibold text-destructive">
                      Cancelar
                    </button>
                  </form>
                ) : r.status === "pendiente" ? (
                  <span className="text-xs text-muted-foreground">Ya no se puede cancelar</span>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
