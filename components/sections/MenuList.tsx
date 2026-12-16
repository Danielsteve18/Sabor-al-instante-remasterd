import Link from "next/link";
import { IconArrowRight } from "@/components/ui/Icons";
import { getCategorias, getPlatos } from "@/lib/data/menu";
import { DishCard } from "@/components/ui/DishCard";
import { MenuCategorias } from "@/components/sections/MenuCategorias";
import { MenuFilters } from "@/components/menu/filters";
import type { Categoria, Plato } from "@/types/menu";
import { EmptyState } from "@/components/ui/EmptyState";

type MenuListProps = {
  category?: string;
  q?: string;
};

/**
 * Lee categorías y platos de Supabase y los muestra agrupados por categoría.
 * Filtra por categoría (slug) y/o búsqueda por nombre cuando se reciben.
 */
export async function MenuList({ category = "todas", q = "" }: MenuListProps) {
  const [categoriasData, platosData] = await Promise.all([
    getCategorias(),
    getPlatos(),
  ]);
  const categorias = (categoriasData ?? []) as Categoria[];
  const platos = (platosData ?? []) as unknown as Plato[];

  const categoriaActiva = category.toLowerCase();
  const termino = q.trim().toLowerCase();

  const secciones = categorias
    .filter((c) => categoriaActiva === "todas" || c.slug.toLowerCase() === categoriaActiva)
    .map((cat) => ({
      categoria: cat,
      platos: platos.filter((p) => {
        const deCategoria = p.categories?.slug === cat.slug;
        const coincideNombre = !termino || p.name.toLowerCase().includes(termino);
        return deCategoria && coincideNombre;
      }),
    }))
    .filter((s) => s.platos.length > 0);

  const seccionesBase = categorias
    .map((cat) => ({ categoria: cat, platos: platos.filter((p) => p.categories?.slug === cat.slug) }))
    .filter((s) => s.platos.length > 0);

  const categoriasConImagen = seccionesBase.map(({ categoria: cat, platos: ps }) => ({
    ...cat,
    image: ps.find((p) => p.image_url)?.image_url ?? null,
    count: ps.length,
  }));

  const hayFiltro = categoriaActiva !== "todas" || termino.length > 0;

  if (secciones.length === 0) {
    return (
      <>
        <MenuFilters categorias={categorias} />
        <div className="mx-auto max-w-[1200px] px-[15px] py-[80px]">
          <EmptyState title={hayFiltro ? "Sin resultados" : "Menú en preparación"}>
            {hayFiltro
              ? "No encontramos platos con esos filtros. Prueba otra categoría o búsqueda."
              : "Por ahora no hay platos disponibles. ¡Vuelve pronto!"}
          </EmptyState>
        </div>
      </>
    );
  }

  return (
    <>
      <MenuFilters categorias={categorias} />
      <MenuCategorias categorias={categoriasConImagen} />

      {secciones.map(({ categoria: cat, platos: ps }) => (
        <section
          key={cat.id}
          id={cat.slug}
          aria-labelledby={`titulo-${cat.slug}`}
          className="scroll-mt-20 px-[15px] py-[60px] min-[993px]:py-[80px]"
        >
          <div className="mx-auto max-w-[1200px]">
            <header className="mb-10 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b border-[var(--color-divider)] pb-6">
              <div className="flex flex-col gap-2">
                <span className="flex items-center gap-[10px] text-sm font-extrabold uppercase tracking-[1px] text-[var(--brand-olive)] before:block before:h-2 before:w-2 before:rounded-full before:bg-[var(--brand-olive)] before:content-['']">
                  Menú &amp; precios
                </span>
                <h2
                  id={`titulo-${cat.slug}`}
                  className="text-[30px] font-extrabold uppercase leading-[1.1] tracking-[-1px] text-[var(--color-light)] min-[993px]:text-[42px]"
                >
                  {cat.name}
                </h2>
              </div>
              <span className="text-sm font-medium text-[var(--text-color)]">
                {ps.length} {ps.length === 1 ? "plato" : "platos"}
              </span>
            </header>

            <div className="grid gap-6 min-[577px]:grid-cols-2 min-[993px]:grid-cols-3">
              {ps.map((plato) => (
                <DishCard key={plato.id} dish={plato} />
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="px-[15px] pb-[80px] pt-[20px] min-[993px]:pb-[110px]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center gap-5 rounded-[24px] border border-[var(--color-divider)] bg-[var(--brand-carbon)] px-6 py-12 text-center">
          <h2 className="max-w-[640px] text-[28px] font-extrabold uppercase leading-[1.1] tracking-[-1px] text-[var(--color-light)] min-[993px]:text-[36px]">
            ¿Listo para probar <span className="text-[var(--brand-olive)]">sabores frescos?</span>
          </h2>
          <p className="max-w-[520px] text-base text-[var(--text-color)]">
            Reserva tu mesa y disfruta de nuestros platos en el momento.
          </p>
          <Link
            href="/reservar"
            className="flex items-center gap-[10px] rounded-full bg-[var(--brand-olive)] px-[25px] py-[17px] text-base font-bold text-[var(--brand-carbon)] no-underline transition duration-300 active:scale-[0.98] hover:bg-[var(--color-light)] hover:text-[var(--dark-color-divider)]"
          >
            Reserva una mesa
            <IconArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
