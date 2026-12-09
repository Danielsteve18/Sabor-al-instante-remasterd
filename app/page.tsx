import type { Metadata } from "next";
import { Suspense } from "react";

import { Categories, CategoriesSkeleton } from "@/components/sections/home/categories";
import { DailyOffers, OffersSkeleton } from "@/components/sections/home/daily-offers";
import { Ingredients } from "@/components/sections/home/ingredients";
import { Testimonials, TestimonialsSkeleton } from "@/components/sections/home/testimonials";
import { Blog, BlogSkeleton } from "@/components/sections/home/blog";
import { ReservationCta, ReservationCtaSkeleton } from "@/components/sections/home/reservation-cta";


export const metadata: Metadata = {
  title: "Sabor al Instante | Restaurante",
  description:
    "Sabor al Instante: ingredientes frescos, ofertas diarias y reservas en línea.",
};

export const dynamic = "force-dynamic";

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
      <Suspense fallback={<TestimonialsSkeleton />}>
      <Testimonials />
      </Suspense>
      <Suspense fallback={<BlogSkeleton />}>
      <Blog />
      </Suspense>
      <Suspense fallback={<ReservationCtaSkeleton />}>
      <ReservationCta />
      </Suspense>

    </main>
  );
}
