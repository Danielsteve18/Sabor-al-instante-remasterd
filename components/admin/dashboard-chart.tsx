import type { PuntoDia, RangoDashboard } from "@/lib/admin/dashboard";

type Props = { serie: PuntoDia[]; rango: RangoDashboard };

export function ReservationsChart({ serie, rango }: Props) {
  const max = Math.max(1, ...serie.map((p) => p.reservas));
  const total = serie.reduce((acc, p) => acc + p.reservas, 0);

  return (
    <section className="min-w-0 overflow-hidden rounded-lg border border-border bg-card p-5 text-card-foreground">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold">Reservas por día</h2>
          <p className="text-sm text-muted-foreground">
            {rango.desde} a {rango.hasta} · {total} {total === 1 ? "reserva" : "reservas"}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">Barras = reservas · línea de valor sobre cada barra</p>
      </div>

      {total === 0 ? (
        <p className="mt-6 rounded-md border border-border bg-background px-4 py-8 text-center text-sm text-muted-foreground">
          No hay reservas en este rango.
        </p>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <div className="min-w-[560px]">
            <div className="flex h-56 items-end gap-1 border-b border-border pb-2" aria-hidden="true">
              {serie.map((p) => {
                const alto = Math.round((p.reservas / max) * 100);
                return (
                  <div key={p.fecha} className="group flex flex-1 flex-col items-center justify-end gap-1">
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {p.reservas > 0 ? p.reservas : ""}
                    </span>
                    <div
                      className="w-full max-w-10 rounded-t-sm bg-primary/80 transition-colors group-hover:bg-primary"
                      style={{ height: `${Math.max(alto, p.reservas > 0 ? 6 : 2)}%` }}
                      title={`${p.label}: ${p.reservas} reservas, ${p.personas} personas`}
                    />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 flex gap-1 text-[10px] text-muted-foreground">
              {serie.map((p, i) => {
                const mostrar = serie.length <= 14 || i % Math.ceil(serie.length / 12) === 0 || i === serie.length - 1;
                return (
                  <div key={p.fecha} className="flex-1 truncate text-center">
                    {mostrar ? p.label : ""}
                  </div>
                );
              })}
            </div>
          </div>

          <table className="sr-only">
            <caption>Reservas por día</caption>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Reservas</th>
                <th scope="col">Personas</th>
              </tr>
            </thead>
            <tbody>
              {serie.map((p) => (
                <tr key={p.fecha}>
                  <td>{p.fecha}</td>
                  <td>{p.reservas}</td>
                  <td>{p.personas}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
