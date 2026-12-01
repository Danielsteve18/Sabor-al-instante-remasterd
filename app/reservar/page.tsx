import type { Metadata } from "next";
import { ReservaForm } from "@/components/forms/ReservaForm";
import { ReservaHero } from "@/components/sections/ReservaHero";
import { ReservaInfo } from "@/components/sections/ReservaInfo";
import { crearReserva } from "./actions";

export const metadata: Metadata = {
  title: "Reservar",
  description:
    "Reserva tu mesa en Sabor al Instante: elige día, hora y número de personas.",
};

export default function ReservarPage() {
  return (
    <main className="flex-1 bg-brand-night">
      <ReservaHero />

      <section className="px-[15px] py-[60px] min-[993px]:py-[90px]">
        <div className="mx-auto grid max-w-[1100px] gap-10 rounded-[18px] bg-brand-carbon p-[26px] shadow-[0_8px_30px_rgba(0,0,0,0.35)] min-[501px]:p-10 min-[901px]:grid-cols-[1fr_1.2fr]">
          <ReservaInfo />

          <div>
            <h2 className="mb-5 text-[26px] font-bold text-brand-white">
              Completa tus datos
            </h2>
            <ReservaForm action={crearReserva} />
          </div>
        </div>
      </section>
    </main>
  );
}
