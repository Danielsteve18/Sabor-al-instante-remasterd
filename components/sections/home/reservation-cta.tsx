import type { ReactNode } from "react";

import { getScheduleSummary } from "@/lib/queries/schedule";
import type { ScheduleLine } from "@/lib/schedule-summary";

import { ButtonLink, Container, SectionBadge, SectionGlow, SectionTitle } from "./shared";

function ClockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-6 w-6"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function CtaShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-brand-night py-[50px] min-[993px]:py-[100px]">
      <SectionGlow position="right" />
      <Container>
        <div className="grid items-center gap-10 rounded-3xl border border-brand-divider bg-brand-carbon p-8 shadow-2xl min-[993px]:grid-cols-[7fr_5fr] min-[993px]:gap-16 min-[993px]:p-14">
          {children}
        </div>
      </Container>
    </section>
  );
}

function CtaText() {
  return (
    <div className="space-y-6">
      <SectionBadge>Reserva una mesa</SectionBadge>
      <SectionTitle accent="Gran Experiencia">
        Reserva ahora tu mesa y disfruta de una
      </SectionTitle>
      <p className="text-base leading-relaxed text-brand-gray min-[993px]:text-lg">
        Elige la fecha, la hora y el número de personas. Te confirmamos tu mesa
        en pocos pasos, con o sin cuenta.
      </p>
      <div className="flex flex-wrap gap-3 pt-2">
        <ButtonLink href="/reservar">Reservar mesa</ButtonLink>
        <ButtonLink href="/menu" variant="secondary">
          Ver el menú
        </ButtonLink>
      </div>
    </div>
  );
}

function ScheduleCard({ lines }: { lines: ScheduleLine[] | null }) {
  return (
    <div className="rounded-2xl border border-brand-divider bg-brand-night p-7">
      <div className="mb-5 flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-olive text-brand-carbon">
          <ClockIcon />
        </span>
        <h3 className="text-xl font-extrabold text-brand-white">Horario de atención</h3>
      </div>

      {lines && lines.length > 0 ? (
        <dl className="divide-y divide-brand-divider">
          {lines.map((line) => (
            <div key={line.label} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
              <dt className="font-semibold text-brand-white">{line.label}</dt>
              <dd className={line.hours === "Cerrado" ? "text-brand-gray" : "font-semibold text-brand-olive"}>
                {line.hours}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-brand-gray">
          Consulta los horarios disponibles al elegir la fecha en la página de reservas.
        </p>
      )}
    </div>
  );
}

export async function ReservationCta() {
  let lines: ScheduleLine[] | null = null;
  try {
    lines = await getScheduleSummary();
  } catch (error) {
    console.error(error);
  }

  return (
    <CtaShell>
      <CtaText />
      <ScheduleCard lines={lines} />
    </CtaShell>
  );
}

export function ReservationCtaSkeleton() {
  return (
    <CtaShell>
      <CtaText />
      <div role="status" aria-busy="true" className="animate-pulse rounded-2xl border border-brand-divider bg-brand-night p-7">
        <span className="sr-only">Cargando horario…</span>
        <div aria-hidden="true" className="mb-5 flex items-center gap-4">
          <div className="h-12 w-12 rounded-full bg-brand-white/10" />
          <div className="h-5 w-40 rounded bg-brand-white/10" />
        </div>
        <div aria-hidden="true" className="space-y-4">
          <div className="h-4 w-full rounded bg-brand-white/10" />
          <div className="h-4 w-full rounded bg-brand-white/10" />
        </div>
      </div>
    </CtaShell>
  );
}
