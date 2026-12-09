import Image from "next/image";
import type { ReactNode } from "react";

import { getApprovedTestimonials } from "@/lib/queries/testimonials";

import { Container, SectionBadge, SectionGlow, SectionTitle } from "./shared";

type TestimonialItem = {
  id: string | number;
  name: string;
  text: string;
  rating?: number;
  avatar?: string;
};

/** Testimonios del sitio original: se muestran mientras no haya testimonios aprobados en la BD. */
const FALLBACK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: "fallback-1",
    name: "Carlos Pérez",
    avatar: "/images/home/customer-1.jpg",
    text: "Una experiencia gastronómica única. Desde la entrada hasta el postre, todo estuvo exquisito. El ambiente acogedor y la atención del personal hicieron que nuestra cena fuera inolvidable.",
  },
  {
    id: "fallback-2",
    name: "José Carlos",
    avatar: "/images/home/customer-2.jpg",
    text: "El mejor lugar para disfrutar de una comida espectacular. La combinación de sabores y la frescura de los ingredientes se nota en cada plato. Además, el servicio es impecable y te hacen sentir como en casa.",
  },
  {
    id: "fallback-3",
    name: "Andrea Rodríguez",
    avatar: "/images/home/customer-3.jpg",
    text: "Nos sorprendió la creatividad en la presentación de los platos y la calidad de los ingredientes. Sin duda, un sitio al que queremos regresar muy pronto.",
  },
];

function QuoteIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="h-9 w-9 text-brand-olive/70"
    >
      <path d="M7.17 6A4.17 4.17 0 0 0 3 10.17V18h7.5v-7.5H6.4c.1-1.3 1.1-2.3 2.4-2.4V6zm9 0A4.17 4.17 0 0 0 12 10.17V18h7.5v-7.5h-4.1c.1-1.3 1.1-2.3 2.4-2.4V6z" />
    </svg>
  );
}

function RatingStars({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`Calificación: ${rating} de 5`} className="flex gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`h-4 w-4 ${i < rating ? "fill-brand-olive text-brand-olive" : "fill-none text-brand-divider"}`}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

function Avatar({ name, src }: { name: string; src?: string }) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={48}
        height={48}
        className="h-12 w-12 rounded-full border-2 border-brand-olive/60 object-cover"
      />
    );
  }
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-olive text-base font-extrabold text-brand-carbon"
    >
      {initials || "?"}
    </span>
  );
}

function TestimonialsShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-brand-night py-[50px] min-[993px]:py-[100px]">
      <SectionGlow position="top" />
      <Container>
        <div className="mx-auto mb-12 flex max-w-3xl flex-col items-center gap-5 text-center min-[993px]:mb-16">
          <SectionBadge centered>Testimonios</SectionBadge>
          <SectionTitle accent="experiencias memorables">
            Historias reales de comidas y
          </SectionTitle>
        </div>
        {children}
      </Container>
    </section>
  );
}

export async function Testimonials() {
  let items: TestimonialItem[] = [];
  try {
    const rows = await getApprovedTestimonials();
    items = rows.map((row) => ({
      id: row.id,
      name: row.author_name,
      text: row.content,
      rating: row.rating,
    }));
  } catch (error) {
    console.error(error);
  }

  // Sin testimonios aprobados (o si la consulta falla) se muestran los del sitio original.
  if (items.length === 0) items = FALLBACK_TESTIMONIALS;

  return (
    <TestimonialsShell>
      {/* Móvil: carrusel con desplazamiento táctil/teclado. Desde 769 px: rejilla. */}
      <ul
        aria-label="Testimonios de clientes"
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 min-[769px]:mx-0 min-[769px]:grid min-[769px]:grid-cols-2 min-[769px]:gap-6 min-[769px]:overflow-visible min-[769px]:px-0 min-[769px]:pb-0 min-[993px]:grid-cols-3"
      >
        {items.map((item) => (
          <li
            key={item.id}
            className="flex w-[85%] shrink-0 snap-center min-[769px]:w-auto min-[769px]:shrink"
          >
            <figure className="flex w-full flex-col gap-5 rounded-2xl border border-brand-divider bg-brand-carbon p-7 shadow-lg transition-colors hover:border-brand-olive/60">
              <QuoteIcon />
              <blockquote className="flex-1 text-base leading-relaxed text-brand-gray">
                {item.text}
              </blockquote>
              {item.rating ? <RatingStars rating={item.rating} /> : null}
              <figcaption className="flex items-center gap-4 border-t border-brand-divider pt-5">
                <Avatar name={item.name} src={item.avatar} />
                <span className="font-extrabold text-brand-white">{item.name}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </TestimonialsShell>
  );
}

export function TestimonialsSkeleton() {
  return (
    <TestimonialsShell>
      <div
        role="status"
        aria-busy="true"
        className="grid animate-pulse grid-cols-1 gap-6 min-[769px]:grid-cols-2 min-[993px]:grid-cols-3"
      >
        <span className="sr-only">Cargando testimonios…</span>
        {Array.from({ length: 3 }, (_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="space-y-5 rounded-2xl border border-brand-divider bg-brand-carbon p-7"
          >
            <div className="h-9 w-9 rounded bg-brand-white/10" />
            <div className="space-y-3">
              <div className="h-3 w-full rounded bg-brand-white/10" />
              <div className="h-3 w-full rounded bg-brand-white/10" />
              <div className="h-3 w-3/4 rounded bg-brand-white/10" />
            </div>
            <div className="flex items-center gap-4 border-t border-brand-divider pt-5">
              <div className="h-12 w-12 rounded-full bg-brand-white/10" />
              <div className="h-4 w-32 rounded bg-brand-white/10" />
            </div>
          </div>
        ))}
      </div>
    </TestimonialsShell>
  );
}
