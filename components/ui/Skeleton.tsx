import type { ReactNode } from "react";

type Tono = "dark" | "light";

/** Bloque "fantasma" de carga. `dark` para el sitio público, `light` para el admin. */
export function Skeleton({
  className = "",
  tone = "dark",
}: {
  className?: string;
  tone?: Tono;
}) {
  const color = tone === "dark" ? "bg-white/10" : "bg-black/10";
  // Si el className ya define el redondeo, no se agrega otro (evita clases en conflicto).
  const redondeo = /\brounded/.test(className) ? "" : "rounded-md";
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse motion-reduce:animate-none ${color} ${redondeo} ${className}`}
    />
  );
}

/** Envuelve un esqueleto y lo anuncia una sola vez a lectores de pantalla. */
export function SkeletonGroup({
  label = "Cargando…",
  className = "",
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
