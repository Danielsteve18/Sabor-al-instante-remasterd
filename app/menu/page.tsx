import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuHero } from "@/components/sections/MenuHero";
import { MenuList } from "@/components/sections/MenuList";
import { MenuSkeleton } from "@/components/sections/MenuSkeleton";

export const metadata: Metadata = {
  title: "Menú",
  description:
    "Conoce el menú de Sabor al Instante: aperitivos, platos principales, acompañamientos y postres.",
};

type SearchParams = Promise<{ category?: string; q?: string }>;

export default async function MenuPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const category = typeof params.category === "string" ? params.category : "todas";
  const q = typeof params.q === "string" ? params.q : "";

  return (
    <main className="flex-1 bg-[var(--dark-color-divider)]">
      <MenuHero />
      <Suspense fallback={<MenuSkeleton />}>
        <MenuList category={category} q={q} />
      </Suspense>
    </main>
  );
}
