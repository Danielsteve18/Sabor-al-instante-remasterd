"use client";

import type { ReactNode } from "react";

type Tono = "dark" | "light";

const TONOS: Record<Tono, { icono: string; titulo: string; texto: string; boton: string }> = {
  dark: {
    icono: "text-brand-error",
    titulo: "text-brand-white",
    texto: "text-brand-gray",
    boton:
      "bg-brand-olive text-brand-carbon hover:bg-brand-white focus-visible:ring-brand-white",
  },
  light: {
    icono: "text-destructive",
    titulo: "text-foreground",
    texto: "text-muted-foreground",
    boton:
      "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring",
  },
};

/**
 * Estado de error único para todo el sitio. Se usa dentro de los `error.tsx`
 * (pasando `onRetry`) o para errores dentro de una sección.
 */
export function ErrorState({
  title = "Algo salió mal",
  children,
  onRetry,
  retryLabel = "Reintentar",
  tone = "dark",
  className = "",
}: {
  title?: string;
  children?: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
  tone?: Tono;
  className?: string;
}) {
  const t = TONOS[tone];
  return (
    <div
      role="alert"
      className={`mx-auto flex max-w-[520px] animate-fade-up flex-col items-center gap-3 text-center motion-reduce:animate-none ${className}`}
    >
      <svg
        className={`h-10 w-10 ${t.icono}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <h2 className={`text-2xl font-extrabold ${t.titulo}`}>{title}</h2>
      {children && <p className={`text-lg ${t.texto}`}>{children}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className={`mt-3 inline-flex items-center gap-2 rounded-full px-6 py-3 font-bold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 active:scale-[0.98] ${t.boton}`}
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
