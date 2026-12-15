import type { ReactNode } from "react";

type Tono = "dark" | "light";

const TONOS: Record<Tono, { caja: string; titulo: string; texto: string }> = {
  dark: {
    caja: "border-brand-divider bg-brand-white/5",
    titulo: "text-brand-white",
    texto: "text-brand-gray",
  },
  light: {
    caja: "border-border bg-muted/40",
    titulo: "text-foreground",
    texto: "text-muted-foreground",
  },
};

/**
 * Estado vacío único para todo el sitio (listas sin datos, filtros sin resultados).
 * Mismo diseño que `SectionMessage` del home, con variante clara para el admin.
 */
export function EmptyState({
  title,
  children,
  action,
  tone = "dark",
  className = "",
}: {
  title: string;
  children?: ReactNode;
  /** Botón o enlace opcional, por ejemplo "Crear la primera categoría". */
  action?: ReactNode;
  tone?: Tono;
  className?: string;
}) {
  const t = TONOS[tone];
  return (
    <div
      role="status"
      className={`animate-fade-up rounded-2xl border border-dashed px-6 py-12 text-center motion-reduce:animate-none ${t.caja} ${className}`}
    >
      <h3 className={`text-xl font-extrabold ${t.titulo}`}>{title}</h3>
      {children && <p className={`mx-auto mt-2 max-w-md ${t.texto}`}>{children}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}
