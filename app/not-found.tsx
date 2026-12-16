import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-brand-night px-[15px] pb-[100px] pt-[160px]">
      <div className="flex max-w-[520px] animate-fade-up flex-col items-center gap-4 text-center motion-reduce:animate-none">
        <p className="text-sm font-extrabold uppercase tracking-[2px] text-brand-olive">
          Error 404
        </p>
        <h1 className="text-3xl font-extrabold text-brand-white min-[769px]:text-[40px]">
          Esta página no existe
        </h1>
        <p className="text-lg text-brand-gray">
          Puede que el enlace esté roto o que la página haya cambiado de lugar.
        </p>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="rounded-full bg-brand-olive px-6 py-3 font-bold text-brand-carbon transition-colors duration-300 hover:bg-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-white active:scale-[0.98]"
          >
            Volver al inicio
          </Link>
          <Link
            href="/menu"
            className="rounded-full border border-brand-divider px-6 py-3 font-bold text-brand-white transition-colors duration-300 hover:border-brand-olive hover:text-brand-olive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-olive active:scale-[0.98]"
          >
            Ver el menú
          </Link>
        </div>
      </div>
    </main>
  );
}
