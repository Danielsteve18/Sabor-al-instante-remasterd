import Link from "next/link";
import type { ReactNode } from "react";

export const HOME_HIGHLIGHTS = [
  "Ingredientes frescos y de origen local",
  "Opciones vegetarianas y aptas para dietas especiales",
  "Maridajes exquisitos y sabores únicos",
];

/** Contenedor de ancho máximo de la identidad visual (1200 px). */
export function Container({ children }: { children: ReactNode }) {
  return <div className="relative mx-auto max-w-[1200px] px-4">{children}</div>;
}

/** Resplandor oliva muy sutil para dar profundidad al fondo de una sección. */
export function SectionGlow({ position = "top" }: { position?: "top" | "right" | "left" }) {
  // Clases completas (no interpoladas) para que Tailwind las detecte.
  const styles = {
    top: "bg-[radial-gradient(60%_50%_at_50%_0%,color-mix(in_oklab,var(--brand-olive)_12%,transparent),transparent)]",
    right:
      "bg-[radial-gradient(50%_60%_at_100%_50%,color-mix(in_oklab,var(--brand-olive)_12%,transparent),transparent)]",
    left: "bg-[radial-gradient(50%_60%_at_0%_50%,color-mix(in_oklab,var(--brand-olive)_12%,transparent),transparent)]",
  };
  return <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${styles[position]}`} />;
}

export function ArrowRightIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4 shrink-0 text-brand-olive" }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  );
}

const ICON_PROPS = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  className: "h-6 w-6",
} as const;

export function StarIcon() {
  return (
    <svg {...ICON_PROPS}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function TagIcon() {
  return (
    <svg {...ICON_PROPS}>
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}

export function DeliveryIcon() {
  return (
    <svg {...ICON_PROPS}>
      <rect x="1" y="3" width="15" height="13" />
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
      <circle cx="5.5" cy="18.5" r="2.5" />
      <circle cx="18.5" cy="18.5" r="2.5" />
    </svg>
  );
}

export function SectionBadge({
  children,
  centered = false,
}: {
  children: ReactNode;
  centered?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 rounded-full border border-brand-divider bg-brand-white/5 px-4 py-1.5 text-sm font-extrabold uppercase tracking-[1px] text-brand-olive ${
        centered ? "mx-auto" : ""
      }`}
    >
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-olive" />
      {children}
    </span>
  );
}

/** Título de sección: 24 / 34 / 42 px según el ancho, con el acento en oliva. */
export function SectionTitle({
  children,
  accent,
}: {
  children: ReactNode;
  accent?: ReactNode;
}) {
  return (
    <h2 className="text-2xl font-extrabold uppercase leading-[1.15] tracking-tight text-brand-white min-[769px]:text-[34px] min-[993px]:text-[42px]">
      {children}
      {accent ? <> <span className="text-brand-olive">{accent}</span></> : null}
    </h2>
  );
}

export function CheckList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 text-brand-gray">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-olive/15">
            <CheckIcon className="h-3 w-3 text-brand-olive" />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  children,
}: {
  href: string;
  variant?: "primary" | "secondary";
  children: ReactNode;
}) {
  const styles =
    variant === "primary"
      ? "bg-brand-olive text-brand-carbon shadow-lg hover:bg-brand-white focus-visible:ring-brand-white"
      : "border border-brand-divider text-brand-white hover:border-brand-olive hover:text-brand-olive focus-visible:ring-brand-olive";
  return (
    <Link
      href={href}
      className={`group/btn inline-flex items-center gap-2 rounded-full px-6 py-4 font-bold transition duration-300 focus-visible:outline-none focus-visible:ring-2 active:scale-[0.98] ${styles}`}
    >
      {children}
      <span className="transition-transform group-hover/btn:translate-x-1">
        <ArrowRightIcon />
      </span>
    </Link>
  );
}

/** Mensaje de estado vacío o de error dentro de una sección. */
export function SectionMessage({
  title,
  children,
  role = "status",
}: {
  title: string;
  children: ReactNode;
  role?: "status" | "alert";
}) {
  return (
    <div
      role={role}
      className="rounded-2xl border border-dashed border-brand-divider bg-brand-white/5 px-6 py-12 text-center"
    >
      <h3 className="text-xl font-extrabold text-brand-white">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-brand-gray">{children}</p>
    </div>
  );
}
