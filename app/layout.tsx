import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { getProfile } from "@/lib/supabase/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sabor al Instante",
  description: "Menú, ofertas diarias y reservas de Sabor al Instante.",
};

/**
 * Script inline que se ejecuta antes del primer paint para evitar flash de
 * tema incorrecto (FOUC). Lee localStorage y aplica data-theme="light" si
 * el usuario lo eligió previamente. No depende de React.
 */
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.setAttribute('data-theme','light');}}catch(e){}})();`;

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const profile = await getProfile();

  return (
    <html lang="es" suppressHydrationWarning>
      {/* eslint-disable-next-line react/no-danger */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-brand-olive focus:px-4 focus:py-2 focus:font-semibold focus:text-brand-carbon"
        >
          Saltar al contenido
        </a>
        <SiteHeader profile={profile} />
        <div id="contenido-principal" tabIndex={-1} className="focus:outline-none">
          {children}
        </div>
      </body>
    </html>
  );
}
