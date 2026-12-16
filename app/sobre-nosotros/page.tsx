import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sobre nosotros | Sabor al Instante",
  description:
    "Conoce la historia, los valores y el equipo detrás de Sabor al Instante.",
};

const IMAGEN_EQUIPO_RESTAURANTE =
  "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=1200&q=80";

const VALORES = [
  {
    titulo: "Ingredientes frescos",
    descripcion:
      "Seleccionamos productos locales de primera calidad cada día para garantizar frescura en cada preparación.",
    imagen:
      "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80",
  },
  {
    titulo: "Sabor auténtico",
    descripcion:
      "Respetamos las recetas tradicionales con un toque moderno que resalta lo mejor de nuestra cocina.",
    imagen:
      "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80",
  },
  {
    titulo: "Atención cercana",
    descripcion:
      "Trabajamos con calidez y agilidad para que cada visita o pedido sea una gran experiencia.",
    imagen:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
  },
];

const EQUIPO = [
  {
    nombre: "Carlos Mendoza",
    cargo: "Chef Ejecutivo",
    bio: "Más de 12 años creando recetas de autor con identidad local.",
    imagen:
      "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
  },
  {
    nombre: "Laura Restrepo",
    cargo: "Jefa de Cocina",
    bio: "Especialista en parrilla, salsas artesanales y control de calidad.",
    imagen:
      "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80",
  },
  {
    nombre: "Andrés Valencia",
    cargo: "Coordinador de Servicio",
    bio: "Encargado de asegurar una atención rápida y cordial en salón y domicilios.",
    imagen:
      "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=800&q=80",
  },
];

export default function SobreNosotrosPage() {
  return (
    <main className="min-h-screen bg-[var(--dark-color-divider)] px-[15px] py-12 text-[var(--color-light)]">
      <div className="mx-auto max-w-[1200px] space-y-14">
        {/* Cabecera institucional */}
        <header className="border-b border-[var(--color-divider)] pb-8 text-center md:text-left">
          <span className="text-xs font-extrabold uppercase tracking-[1.5px] text-[var(--brand-olive)]">
            Nuestra esencia
          </span>
          <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-[-0.5px] md:text-5xl">
            Sobre nosotros
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-color)] md:mx-0 md:text-base">
            En Sabor al Instante combinamos tradición culinaria, ingredientes
            frescos y un servicio ágil para llevar lo mejor de nuestra cocina a
            tu mesa.
          </p>
        </header>

        {/* Historia + Cuadro grande con foto del equipo */}
        <section
          aria-labelledby="historia-heading"
          className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12"
        >
          <div className="space-y-4 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-olive)]">
              Nuestra historia
            </span>
            <h2
              id="historia-heading"
              className="text-2xl font-extrabold text-[var(--color-light)] md:text-3xl"
            >
              Pasión por la buena comida desde el primer día
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-color)] md:text-base">
              Sabor al Instante nació como un proyecto familiar con una meta
              clara: ofrecer platos preparados al momento con el sabor casero de
              siempre y la rapidez que exige el ritmo actual.
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-color)] md:text-base">
              Con el paso del tiempo, nuestro equipo creció alrededor de la
              cocina abierta, perfeccionando cada receta y construyendo una
              comunidad de clientes que nos eligen día tras día.
            </p>
          </div>

          <figure className="group relative overflow-hidden rounded-[20px] border border-[var(--color-divider)] bg-[var(--brand-carbon)] lg:col-span-6">
            <div className="relative aspect-[16/10] w-full">
              <img
                src={IMAGEN_EQUIPO_RESTAURANTE}
                alt="Equipo de cocina y servicio de Sabor al Instante"
                decoding="async"
                fetchPriority="high"
                width={1200}
                height={750}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[var(--dark-color-divider)] via-[var(--dark-color-divider)]/30 to-[var(--brand-olive)]/15"
              />
            </div>

            <figcaption className="relative z-10 border-t border-[var(--color-divider)] bg-[var(--brand-carbon)] px-5 py-3 text-xs font-medium text-[var(--color-light)]">
              Nuestro equipo de cocina y atención trabajando en conjunto.
            </figcaption>
          </figure>
        </section>

        {/* Sección de valores */}
        <section aria-labelledby="valores-heading" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-olive)]">
              Lo que nos define
            </span>
            <h2
              id="valores-heading"
              className="mt-1 text-2xl font-extrabold text-[var(--color-light)] md:text-3xl"
            >
              Nuestros valores
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {VALORES.map((valor) => (
              <article
                key={valor.titulo}
                className="group relative min-h-[220px] overflow-hidden rounded-[20px] border border-[var(--color-divider)] bg-[var(--brand-carbon)] p-6 transition-colors hover:border-[var(--brand-olive)]"
              >
                <img
                  src={valor.imagen}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={600}
                  className="absolute inset-0 h-full w-full object-cover opacity-35 transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/75 to-black/60"
                />

                <div className="relative z-10 flex h-full flex-col justify-end">
                  <h3 className="text-lg font-extrabold text-[var(--color-light)]">
                    {valor.titulo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                    {valor.descripcion}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Sección del equipo */}
        <section aria-labelledby="equipo-heading" className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--brand-olive)]">
              Talento humano
            </span>
            <h2
              id="equipo-heading"
              className="mt-1 text-2xl font-extrabold text-[var(--color-light)] md:text-3xl"
            >
              Conoce a nuestro equipo
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {EQUIPO.map((persona) => (
              <article
                key={persona.nombre}
                className="group relative min-h-[220px] overflow-hidden rounded-[20px] border border-[var(--color-divider)] bg-[var(--brand-carbon)] p-6 transition-colors hover:border-[var(--brand-olive)]"
              >
                <img
                  src={persona.imagen}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  decoding="async"
                  width={800}
                  height={600}
                  className="absolute inset-0 h-full w-full object-cover opacity-30 transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/75 to-black/60"
                />

                <div className="relative z-10 flex h-full flex-col justify-end">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--brand-olive)]">
                    {persona.cargo}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-[var(--color-light)]">
                    {persona.nombre}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-200">
                    {persona.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Llamado a la acción hacia el menú */}
        <section className="flex flex-col items-center justify-between gap-4 rounded-[20px] border border-[var(--color-divider)] bg-[var(--brand-carbon)] p-6 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-lg font-extrabold text-[var(--color-light)]">
              ¿Listo para probar nuestra cocina?
            </h2>
            <p className="mt-1 text-sm text-[var(--text-color)]">
              Explora nuestros platos preparados al instante.
            </p>
          </div>
          <Link
            href="/menu"
            className="shrink-0 rounded-full bg-[var(--brand-olive)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[var(--brand-carbon)] transition-opacity hover:opacity-90"
          >
            Ver menú
          </Link>
        </section>
      </div>
    </main>
  );
}