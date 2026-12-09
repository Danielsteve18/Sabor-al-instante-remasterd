import type { ScheduleDay } from "@/types/database";
import { resumenHorario } from "@/lib/reservas";

const recomendaciones = [
  "Reserva mínimo con 2 horas de anticipación.",
  "Llega 10 minutos antes de tu hora programada.",
  "Las reservas se mantienen por 15 minutos.",
];

/** Columna informativa de /reservar: horarios, contacto y recomendaciones. */
export function ReservaInfo( { horarios }: { horarios?: ScheduleDay[] } ) {
  return (
    <div className="text-brand-gray">
      <h3 className="mb-2 text-lg font-bold text-brand-olive">Horarios de atención</h3>
      <div className="space-y-1">
        {resumenHorario(horarios).map((linea) => (
          <p key={linea}>{linea}</p>
        ))}
      </div>

      <h3 className="mb-2 mt-6 text-lg font-bold text-brand-olive">Contacto</h3>
      <p>
        <strong className="text-brand-white">Tel:</strong> +57 300 123 4567
      </p>
      <p className="mt-1">
        <strong className="text-brand-white">Dirección:</strong> Viva Centro
        Comercial, Calle 2N #66-86 Km 11, Buenaventura, Valle del Cauca
      </p>

      <h3 className="mb-2 mt-6 text-lg font-bold text-brand-olive">Recomendaciones</h3>
      <ul className="list-disc space-y-1 pl-5">
        {recomendaciones.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
    </div>
  );
}
