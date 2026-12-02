import type { ReactNode } from "react";

import { DishCard } from "@/components/ui/DishCard";
import { formatTodayLabel, getTodayOffers } from "@/lib/queries/offers";

import {
  ButtonLink,
  CheckList,
  Container,
  HOME_HIGHLIGHTS,
  SectionBadge,
  SectionGlow,
  SectionMessage,
  SectionTitle,
} from "./shared";

/** Columna de texto (izquierda) + contenido con datos (derecha), como en el home original. */
function OffersShell({ children }: { children: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-brand-night py-[50px] min-[993px]:py-[100px]">
      <SectionGlow position="right" />
      <Container>
        <div className="grid items-center gap-12 min-[993px]:grid-cols-[5fr_7fr] min-[993px]:gap-16">
          <div className="space-y-6">
            <SectionBadge>Ofertas diarias</SectionBadge>
            <SectionTitle accent="Ofertas diarias">Ahorre con nuestras</SectionTitle>
            <p className="text-base leading-relaxed text-brand-gray min-[993px]:text-lg">
              Cada día es una oportunidad para disfrutar de tus platos favoritos
              a un precio reducido. Explora nuestras ofertas diarias rotativas y
              disfruta de comidas sabrosas a una fracción del costo.
            </p>
            <CheckList items={HOME_HIGHLIGHTS} />
            <div className="flex flex-wrap gap-3 pt-2">
              <ButtonLink href="/reservar">Reserva una mesa</ButtonLink>
              <ButtonLink href="/menu" variant="secondary">
                Explorar menú
              </ButtonLink>
            </div>
          </div>

          <div>{children}</div>
        </div>
      </Container>
    </section>
  );
}

export async function DailyOffers() {
  let offers;
  try {
    offers = await getTodayOffers();
  } catch (error) {
    console.error(error);
    return (
      <OffersShell>
        <SectionMessage title="No pudimos cargar las ofertas" role="alert">
          Recarga la página en unos segundos.
        </SectionMessage>
      </OffersShell>
    );
  }

  if (offers.length === 0) {
    return (
      <OffersShell>
        <SectionMessage title="Hoy no hay ofertas">
          Vuelve mañana: las ofertas cambian cada día. Mientras tanto, mira el
          menú completo.
        </SectionMessage>
      </OffersShell>
    );
  }

  return (
    <OffersShell>
      <p className="mb-5 flex items-center gap-3 text-sm font-semibold capitalize text-brand-gray">
        <span aria-hidden="true" className="h-px flex-1 bg-brand-divider" />
        Ofertas de hoy · {formatTodayLabel()}
        <span aria-hidden="true" className="h-px flex-1 bg-brand-divider" />
      </p>
      <ul
        className={`grid gap-6 ${
          offers.length === 1
            ? "mx-auto max-w-sm grid-cols-1"
            : "grid-cols-1 min-[577px]:grid-cols-2"
        }`}
      >
        {offers.map((offer) => (
          <li key={offer.id} className="flex flex-col gap-2">
            <DishCard dish={offer.dish} oferta={offer.offer_price} />
            {offer.note ? (
              <p className="px-1 text-sm italic text-brand-gray">{offer.note}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </OffersShell>
  );
}

export function OffersSkeleton() {
  return (
    <OffersShell>
      <div
        role="status"
        aria-busy="true"
        className="grid animate-pulse grid-cols-1 gap-6 min-[577px]:grid-cols-2"
      >
        <span className="sr-only">Cargando ofertas…</span>
        {Array.from({ length: 2 }, (_, i) => (
          <div
            key={i}
            aria-hidden="true"
            className="overflow-hidden rounded-2xl border border-brand-divider bg-brand-carbon"
          >
            <div className="h-48 w-full bg-brand-white/10" />
            <div className="space-y-3 p-4">
              <div className="h-5 w-2/3 rounded bg-brand-white/10" />
              <div className="h-3 w-full rounded bg-brand-white/10" />
              <div className="flex items-center justify-between pt-4">
                <div className="h-5 w-20 rounded bg-brand-white/10" />
                <div className="h-9 w-28 rounded-xl bg-brand-white/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </OffersShell>
  );
}
