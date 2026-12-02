import type { Metadata } from "next";
import { Suspense } from "react";

import { Categories, CategoriesSkeleton } from "@/components/sections/home/categories";
import { DailyOffers, OffersSkeleton } from "@/components/sections/home/daily-offers";
import { Ingredients } from "@/components/sections/home/ingredients";

export const metadata: Metadata = {
  title: "Sabor al Instante | Restaurante",
  description:
    "Sabor al Instante: ingredientes frescos, ofertas diarias y reservas en línea.",
};

export default function Home() {
  return (
    <main className="bg-brand-night">
      {/* Cada sección con datos hace su propia consulta y se transmite con su esqueleto. */}
      <Suspense fallback={<CategoriesSkeleton />}>
        <Categories />
      </Suspense>
      <Suspense fallback={<OffersSkeleton />}>
        <DailyOffers />
      </Suspense>
      <Ingredients />
    </main>
  );
}
