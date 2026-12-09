import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/contact-form";

export const metadata: Metadata = {
  title: "Contacto",
  description:
    "Contáctanos, consulta nuestros horarios de atención y ubicación del restaurante.",
};

const HORARIOS = [
  { dias: "Martes a Jueves", horas: "12:00 p. m. – 9:00 p. m." },
  { dias: "Viernes y Sábado", horas: "12:00 p. m. – 11:00 p. m." },
  { dias: "Domingo", horas: "12:00 p. m. – 6:00 p. m." },
  { dias: "Lunes", horas: "Cerrado" },
];

export default function ContactoPage() {
  return (
    <main className="min-h-screen bg-[var(--dark-color-divider)] px-[15px] py-12 text-[var(--color-light)] min-[993px]:py-20">
      <div className="mx-auto max-w-[1200px]">
        {/* Encabezado */}
        <header className="mb-12 border-b border-[var(--color-divider)] pb-8">
          <span className="text-sm font-extrabold uppercase tracking-[1px] text-[var(--color-primary)]">
            Hablemos
          </span>
          <h1 className="mt-2 text-[32px] font-extrabold uppercase leading-[1.1] tracking-[-1px] min-[993px]:text-[48px]">
            Contacto
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[var(--text-color)]">
            ¿Tienes dudas sobre el menú, eventos especiales o sugerencias?
            Escríbenos o visítanos en nuestro local.
          </p>
        </header>

        {/* Grid principal: Información + Formulario */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Columna izquierda: Datos, horarios y ubicación */}
          <aside
            aria-label="Información del restaurante"
            className="flex flex-col gap-6 lg:col-span-5"
          >
            <div className="rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-secondary)] p-6">
              <h2 className="text-lg font-extrabold uppercase text-[var(--color-light)]">
                Datos de contacto
              </h2>
              <ul className="mt-4 space-y-3 text-sm text-[var(--text-color)]">
                <li>
                  <strong className="text-[var(--color-light)]">
                    Dirección:
                  </strong>{" "}
                  Calle Principal # 10-25, Centro
                </li>
                <li>
                  <strong className="text-[var(--color-light)]">
                    Teléfono:
                  </strong>{" "}
                  <a
                    href="tel:+573000000000"
                    className="underline-offset-4 hover:text-[var(--color-primary)] hover:underline"
                  >
                    +57 300 000 0000
                  </a>
                </li>
                <li>
                  <strong className="text-[var(--color-light)]">Correo:</strong>{" "}
                  <a
                    href="mailto:contacto@saboralinstante.com"
                    className="underline-offset-4 hover:text-[var(--color-primary)] hover:underline"
                  >
                    contacto@saboralinstante.com
                  </a>
                </li>
              </ul>

              <div className="mt-5">
                <a
                  href="https://maps.google.com/?q=Restaurante"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-divider)] bg-[var(--dark-color-divider)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--color-light)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  Ver ubicación en mapa
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <div className="rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-secondary)] p-6">
              <h2 className="text-lg font-extrabold uppercase text-[var(--color-light)]">
                Horario de atención
              </h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                {HORARIOS.map((item) => (
                  <div
                    key={item.dias}
                    className="flex items-center justify-between border-b border-[var(--color-divider)]/60 pb-2 last:border-none last:pb-0"
                  >
                    <dt className="text-[var(--text-color)]">{item.dias}</dt>
                    <dd className="font-semibold text-[var(--color-light)]">
                      {item.horas}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          {/* Columna derecha: Formulario */}
          <section
            aria-label="Formulario de contacto"
            className="rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-secondary)] p-6 lg:col-span-7 min-[993px]:p-8"
          >
            <h2 className="text-xl font-extrabold uppercase text-[var(--color-light)]">
              Envíanos un mensaje
            </h2>
            <p className="mt-1 text-sm text-[var(--text-color)]">
              Completa los campos y te responderemos lo antes posible.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}