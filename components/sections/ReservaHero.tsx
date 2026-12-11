import Image from "next/image";

/** Banner superior de /reservar. */
export function ReservaHero() {
  return (
    <section className="relative isolate flex min-h-[340px] items-center overflow-hidden px-[15px] pb-14 pt-[140px]">
      <Image
        src="/images/hero-bg.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      {/* Capa oscura para que el texto se lea sobre la foto */}
      <div className="absolute inset-0 -z-10 bg-black/70" aria-hidden="true" />

      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-[15px]">
        <span className="flex items-center gap-[10px] text-sm font-extrabold uppercase tracking-[1px] text-brand-olive before:block before:h-2 before:w-2 before:rounded-full before:bg-brand-olive before:content-['']">
          Reservas
        </span>
        <h1 className="text-[34px] font-extrabold uppercase leading-[1.1] tracking-[-1px] text-brand-white min-[993px]:text-[56px]">
          Reserva tu <span className="text-brand-olive">mesa</span>
        </h1>
        <p className="max-w-[620px] text-lg leading-normal text-brand-gray">
          Elige el día, la hora y cuántas personas serán. Nosotros nos
          encargamos del resto.
        </p>
      </div>
    </section>
  );
}
