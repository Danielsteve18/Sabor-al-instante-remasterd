import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { getMenu } from "@/lib/queries/catalog";

import {
  ArrowRightIcon,
  Container,
  SectionBadge,
  SectionGlow,
  SectionMessage,
  SectionTitle,
} from "./shared";

const IMAGES = {
  aperitivos: "/images/menu/aperitivos-1.webp",
  principales: "/images/menu/main-dishes-1.webp",
  acompanamientos: "/images/menu/sides-1.webp",
  postres: "/images/menu/desserts-3.webp",
  Sopas: "/images/menu/soups-1.webp",
  Ensaladas: "/images/menu/salads-1.webp",

};

/**
 * Imagen y texto de cada categoría. Se busca por el slug de la BD (sin tildes y en minúsculas).
 * Los textos de aperitivos, principales, sopas y ensaladas son los de `info.md`;
 * el resto es texto nuevo en el mismo tono y se puede editar aquí.
 */
const CATEGORY_VISUALS: Record<string, { image: string; blurb: string }> = {
  aperitivos: {
    image: IMAGES.aperitivos,
    blurb:
      "Nuestros aperitivos son la manera perfecta de comenzar su experiencia gastronómica con sabores.",
  },
  entradas: {
    image: IMAGES.aperitivos,
    blurb:
      "Pequeños bocados para abrir el apetito y comenzar la comida con sabores frescos.",
  },
  principales: {
    image: IMAGES.principales,
    blurb:
      "Ofrecemos sabores atrevidos y recetas elaboradas por expertos que satisfacen todos los gustos.",
  },
  acompanamientos: {
    image: IMAGES.acompanamientos,
    blurb:
      "El complemento ideal para cada plato: guarniciones sencillas, bien sazonadas y hechas al momento.",
  },
  postres: {
    image: IMAGES.postres,
    blurb:
      "El cierre dulce de la comida: postres caseros para quienes siempre guardan un espacio para algo más.",
  },
  sopas: {
    image: IMAGES.principales,
    blurb:
      "Cálidas, reconfortantes y llenas de sabor, nuestras sopas son el comienzo perfecto para cualquier comida.",
  },
  ensaladas: {
    image: IMAGES.acompanamientos,
    blurb:
      "Refrescantes, vibrantes y llenas de sabores refrescantes, nuestras ensaladas están elaboradas para los sentidos.",
  },
};

/** Texto por si llega una categoría nueva que no está en el mapa de arriba. */
const DEFAULT_BLURB =
  "Descubre todos los platos de esta categoría y elige tu favorito en nuestro menú.";

const IMAGE_POOL = Object.values(IMAGES);

function normalize(slug: string) {
  return slug
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/**
 * Asigna imagen y texto a cada categoría procurando no repetir imagen entre tarjetas:
 * si la imagen preferida ya se usó, toma una libre; si ya no quedan, rota.
 */
function visualsFor(slugs: string[]) {
  const used = new Set<string>();
  return slugs.map((slug, index) => {
    const normalized = normalize(slug);
    const key = Object.keys(CATEGORY_VISUALS).find((k) => normalized.includes(k));
    const known = key ? CATEGORY_VISUALS[key] : undefined;

    let image = known?.image;
    if (!image || used.has(image)) {
      image =
        IMAGE_POOL.find((candidate) => !used.has(candidate)) ??
        IMAGE_POOL[index % IMAGE_POOL.length];
    }
    used.add(image);

    return { image, blurb: known?.blurb ?? DEFAULT_BLURB };
  });
}

/**
 * Rejilla de columnas: 1 en móvil, 2 en tablet y 3 en escritorio (6 categorías = 3 arriba y 3 abajo).
 * Con 4 categorías en escritorio se usan 2 columnas (2 y 2). Clases completas para que Tailwind las detecte.
 */
function gridClass(count: number) {
  return count === 4
    ? "grid grid-cols-1 gap-6 min-[577px]:grid-cols-2 mx-auto max-w-4xl"
    : "grid grid-cols-1 gap-6 min-[577px]:grid-cols-2 min-[993px]:grid-cols-3";
}

function CategoriesShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-brand-carbon py-[50px] min-[993px]:py-[100px]">
      <SectionGlow position="top" />
      <Container>
        <div className="mx-auto mb-12 flex max-w-3xl flex-col items-center gap-5 text-center min-[993px]:mb-16">
          <SectionBadge centered>Platos principales</SectionBadge>
          <SectionTitle accent="platos principales">
            Satisface tus antojos con nuestros exclusivos
          </SectionTitle>
        </div>
        {children}
      </Container>
    </section>
  );
}

export async function Categories() {
  let menu;
  try {
    menu = await getMenu();
  } catch (error) {
    console.error(error);
    return (
      <CategoriesShell>
        <SectionMessage title="No pudimos cargar las categorías" role="alert">
          Recarga la página en unos segundos o consulta el menú completo.
        </SectionMessage>
      </CategoriesShell>
    );
  }

  if (menu.length === 0) {
    return (
      <CategoriesShell>
        <SectionMessage title="Estamos preparando el menú">
          Muy pronto publicaremos nuestras categorías y platos.
        </SectionMessage>
      </CategoriesShell>
    );
  }

  const visuals = visualsFor(menu.map((category) => category.slug));

  return (
    <CategoriesShell>
      <ul className={gridClass(menu.length)}>
        {menu.map((category, index) => {
          const { image, blurb } = visuals[index];
          const count = category.dishes.length;
          return (
            <li key={category.id} className="flex">
              {/* `flex` en el li hace que todas las tarjetas de una fila tengan la misma altura */}
              <Link
                href={`/menu#${category.slug}`}
                className="group flex w-full flex-col overflow-hidden rounded-2xl border border-brand-divider bg-brand-night shadow-lg transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand-olive/60 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={image}
                    alt=""
                    fill
                    priority={index === 0}
                    sizes="(max-width: 576px) 90vw, (max-width: 992px) 45vw, 380px"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-brand-night via-brand-night/30 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-brand-olive text-sm font-extrabold text-brand-carbon shadow-lg"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="absolute right-4 top-4 rounded-full bg-brand-night/80 px-3 py-1 text-xs font-bold text-brand-white backdrop-blur-sm">
                    {count} {count === 1 ? "plato" : "platos"}
                  </span>
                  <h3 className="absolute inset-x-5 bottom-4 text-2xl font-extrabold leading-tight text-brand-white">
                    {category.name}
                  </h3>
                </div>

                <div className="flex flex-1 flex-col gap-4 p-6">
                  <p className="text-sm leading-relaxed text-brand-gray">{blurb}</p>
                  <span className="mt-auto inline-flex items-center gap-2 border-t border-brand-divider pt-4 text-sm font-bold text-brand-olive">
                    Ver platos
                    <span className="transition-transform group-hover:translate-x-1">
                      <ArrowRightIcon />
                    </span>
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      <p className="mt-12 text-center text-brand-gray">
        ¿Tienes hambre de algo delicioso?{" "}
        <Link
          href="/menu"
          className="font-bold text-brand-olive underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive"
        >
          ¡Mira todos los platos!
        </Link>
      </p>
    </CategoriesShell>
  );
}

export function CategoriesSkeleton() {
  return (
    <CategoriesShell>
      <div
        role="status"
        aria-busy="true"
        className={`animate-pulse ${gridClass(6)}`}
      >
        <span className="sr-only">Cargando categorías…</span>
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="overflow-hidden rounded-2xl border border-brand-divider bg-brand-night"
          >
            <div className="aspect-[4/3] w-full bg-brand-white/10" />
            <div className="space-y-3 p-6">
              <div className="h-3 w-full rounded bg-brand-white/10" />
              <div className="h-3 w-4/5 rounded bg-brand-white/10" />
              <div className="mt-4 h-4 w-24 rounded bg-brand-white/10" />
            </div>
          </div>
        ))}
      </div>
    </CategoriesShell>
  );
}