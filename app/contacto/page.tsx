import type { Metadata } from "next";
import { ContactoForm } from "@/components/forms/contacto-form";
import { resumenHorario } from "@/lib/reservas";
import { RESTAURANTE } from "@/lib/restaurante";
import { createClient } from "@/lib/supabase/server";
import type { ScheduleDay } from "@/types/database";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contáctanos en Sabor al Instante. Resuelve tus dudas o envíanos tus comentarios.",
};

export default async function ContactoPage() {
  // Mismo horario y mismos datos que /reservar: el horario sale de la tabla `schedule`.
  const supabase = await createClient();
  const { data: horarios, error } = await supabase
    .from("schedule")
    .select("id, day_of_week, open_time, close_time, closed")
    .order("day_of_week");
  if (error) console.error("Error leyendo schedule:", error.message);
  const lineasHorario = resumenHorario((horarios ?? []) as ScheduleDay[]);

  return (
    <main className="min-h-screen bg-[var(--dark-color-divider)]">
      <section className="px-[15px] pb-10 pt-16 md:pb-16 md:pt-24">
        <div className="mx-auto max-w-[1200px]">
          <span className="mb-2 inline-block text-xs font-extrabold uppercase tracking-[1px] text-[var(--brand-olive)]">
            Contáctanos
          </span>
          <h1 className="mb-3 text-3xl font-extrabold uppercase tracking-[-0.5px] text-[var(--color-light)] md:text-5xl">
            Ponte en contacto con nosotros
          </h1>
          <p className="max-w-[640px] text-base leading-relaxed text-[var(--text-color)]">
            ¿Tienes alguna pregunta, sugerencia o quieres hacer una reserva especial?
            Completa el formulario y nuestro equipo te responderá lo antes posible.
          </p>
        </div>
      </section>

      <section
        aria-labelledby="formulario-contacto"
        className="px-[15px] pb-16 md:pb-24"
      >
        <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <div className="rounded-2xl border border-[var(--color-divider)] bg-[var(--dark-color)] p-6 md:p-8">
            <h2
              id="formulario-contacto"
              className="mb-2 text-xl font-extrabold uppercase tracking-[-0.5px] text-[var(--color-light)] md:text-2xl"
            >
              Envíanos un mensaje
            </h2>
            <p className="mb-6 text-sm leading-relaxed text-[var(--text-color)]">
              Los campos marcados con * son obligatorios.
            </p>
            <ContactoForm />
          </div>

          <aside className="flex flex-col gap-5 rounded-2xl border border-[var(--color-divider)] bg-[var(--dark-color)] p-6 md:p-8">
            <h2 className="text-xl font-extrabold uppercase tracking-[-0.5px] text-[var(--color-light)]">
              Información de contacto
            </h2>
            <ul className="space-y-5 text-sm text-[var(--text-color)]">
              <li>
                <p className="font-bold uppercase tracking-[0.5px] text-[var(--color-light)]">Ubicación</p>
                <p className="mt-1 leading-relaxed">{RESTAURANTE.direccionLinea1}<br />{RESTAURANTE.direccionLinea2}</p>
              </li>
              <li>
                <p className="font-bold uppercase tracking-[0.5px] text-[var(--color-light)]">Teléfono</p>
                <p className="mt-1"><a href={RESTAURANTE.telefonoHref} className="transition-colors hover:text-[var(--brand-olive)]">{RESTAURANTE.telefono}</a></p>
              </li>
              <li>
                <p className="font-bold uppercase tracking-[0.5px] text-[var(--color-light)]">Correo electrónico</p>
                <p className="mt-1 break-words"><a href={`mailto:${RESTAURANTE.correo}`} className="transition-colors hover:text-[var(--brand-olive)]">{RESTAURANTE.correo}</a></p>
              </li>
              <li>
                <p className="font-bold uppercase tracking-[0.5px] text-[var(--color-light)]">Horario de atención</p>
                <div className="mt-1 space-y-0.5 leading-relaxed">
                  {lineasHorario.map((linea) => (
                    <p key={linea}>{linea}</p>
                  ))}
                </div>
              </li>
            </ul>
            <div className="mt-auto rounded-xl bg-[var(--dark-color-divider)] p-4 text-sm leading-relaxed text-[var(--text-color)]">
              <p className="font-semibold text-[var(--color-light)]">Tiempo de respuesta</p>
              <p className="mt-1">Normalmente respondemos en un plazo de 24 a 48 horas hábiles.</p>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
