"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Categoria } from "@/types/menu";
import { IconX } from "@/components/ui/Icons";

interface MenuFiltersProps {
  categorias: Categoria[];
}

export function MenuFilters({ categorias }: MenuFiltersProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const currentCategory = searchParams.get("category") ?? "todas";
  const [searchTerm, setSearchTerm] = useState(searchParams.get("q") ?? "");

  const updateUrlParams = (key: "category" | "q", value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const limpio = value.trim();
    if (limpio && limpio !== "todas") params.set(key, limpio);
    else params.delete(key);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const urlQuery = searchParams.get("q") ?? "";
      const trimmed = searchTerm.trim();
      if (trimmed !== urlQuery) updateUrlParams("q", trimmed);
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  useEffect(() => {
    setSearchTerm(searchParams.get("q") ?? "");
  }, [searchParams]);

  return (
    <section aria-label="Filtros del menú" className="mx-auto max-w-[1200px] px-[15px] pt-10">
      <div className="flex flex-col gap-4 rounded-[20px] border border-[var(--color-divider)] bg-[var(--brand-carbon)] p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => updateUrlParams("category", "todas")}
            className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
              currentCategory === "todas"
                ? "bg-[var(--brand-olive)] text-[var(--brand-carbon)]"
                : "border border-[var(--color-divider)] bg-[var(--dark-color-divider)] text-[var(--text-color)] hover:text-[var(--color-light)]"
            }`}
          >
            Todas
          </button>
          {categorias.map((categoria) => {
            const isActive = currentCategory.toLowerCase() === categoria.slug.toLowerCase();
            return (
              <button
                key={categoria.id}
                type="button"
                onClick={() => updateUrlParams("category", categoria.slug)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  isActive
                    ? "bg-[var(--brand-olive)] text-[var(--brand-carbon)]"
                    : "border border-[var(--color-divider)] bg-[var(--dark-color-divider)] text-[var(--text-color)] hover:text-[var(--color-light)]"
                }`}
              >
                {categoria.name}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.currentTarget.value)}
            placeholder="Buscar plato por nombre..."
            aria-label="Buscar plato por nombre"
            className="w-full rounded-full border border-[var(--color-divider)] bg-[var(--dark-color-divider)] px-4 py-2.5 pr-9 text-sm text-[var(--color-light)] placeholder-[var(--text-color)] focus:border-[var(--brand-olive)] focus:outline-none"
          />
                    {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded px-1 text-sm text-[var(--text-color)] hover:text-[var(--color-light)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-olive)]"
            >
              <IconX className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
