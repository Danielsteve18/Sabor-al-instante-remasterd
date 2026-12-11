import Image from "next/image";
import type { ReactNode } from "react";

import {
  ButtonLink,
  Container,
  DeliveryIcon,
  SectionBadge,
  SectionGlow,
  SectionTitle,
  StarIcon,
  TagIcon,
} from "./shared";

const OPTIONS: { label: string; icon: ReactNode }[] = [
  { label: "Las mejores cualidades", icon: <StarIcon /> },
  { label: "Sistema de descuentos", icon: <TagIcon /> },
  { label: "Primera entrega", icon: <DeliveryIcon /> },
];

const CUSTOMERS = [
  "/images/home/customer-1.jpg",
  "/images/home/customer-2.jpg",
  "/images/home/customer-3.jpg",
];

export function Ingredients() {
  return (
    <section className="relative overflow-hidden bg-brand-carbon py-[50px] min-[993px]:py-[100px]">
      <SectionGlow position="left" />
      <Container>
        <div className="grid items-center gap-12 min-[993px]:grid-cols-2 min-[993px]:gap-16">
          <div className="relative mx-auto w-full max-w-[500px] pb-10">
            {/* Marco decorativo desplazado detrás de la imagen */}
            <div
              aria-hidden="true"
              className="absolute -left-3 -top-3 h-[calc(100%-2.5rem)] w-full rounded-2xl border-2 border-brand-olive/40"
            />
            <Image
              src="/images/home/chef-our-ingredients.png"
              alt="Chef preparando ingredientes frescos"
              width={500}
              height={500}
              sizes="(max-width: 992px) 90vw, 500px"
              className="relative h-auto w-full rounded-2xl object-cover shadow-2xl"
            />
            <div className="absolute -bottom-0 right-3 flex items-center gap-4 rounded-2xl border border-brand-divider bg-brand-night px-5 py-4 shadow-2xl min-[577px]:-right-4">
              <div>
                <p className="text-2xl font-extrabold leading-none text-brand-olive">
                  620+
                </p>
                <p className="mt-1 text-sm font-semibold text-brand-white">
                  Clientes satisfechos
                </p>
              </div>
              <div aria-hidden="true" className="flex -space-x-3">
                {CUSTOMERS.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 rounded-full border-2 border-brand-night object-cover"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <SectionBadge>Nuestros ingredientes</SectionBadge>
            <SectionTitle accent="Sabores Frescos">
              Elaborando platos excelentes con
            </SectionTitle>
            <p className="text-base leading-relaxed text-brand-gray min-[993px]:text-lg">
              En Sabor al Instante nos enorgullecemos de utilizar únicamente los
              ingredientes más frescos, seleccionados a mano y sin conservantes
              ni aditivos artificiales. Pruebe la diferencia en cada bocado
              mientras servimos platos elaborados con lo mejor de la naturaleza.
            </p>

            <ul className="grid gap-4 min-[577px]:grid-cols-3">
              {OPTIONS.map(({ label, icon }) => (
                <li
                  key={label}
                  className="flex items-center gap-4 rounded-2xl border border-brand-divider bg-brand-night p-4 transition-colors hover:border-brand-olive/60 min-[577px]:flex-col min-[577px]:gap-3 min-[577px]:py-6 min-[577px]:text-center"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-olive text-brand-carbon">
                    {icon}
                  </span>
                  <span className="font-bold text-brand-white">{label}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2">
              <ButtonLink href="/reservar">Reserva una mesa</ButtonLink>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
