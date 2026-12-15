import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sabor al Instante",
  description: "Menú, ofertas diarias y reservas de Sabor al Instante.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-brand-olive focus:px-4 focus:py-2 focus:font-semibold focus:text-brand-carbon"
        >
          Saltar al contenido
        </a>
        <SiteHeader />
        <div id="contenido-principal" tabIndex={-1} className="focus:outline-none">
          {children}
        </div>
      </body>
    </html>
  );
}
