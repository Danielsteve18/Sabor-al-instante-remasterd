"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { UserMenu } from "@/components/layout/UserMenu";

type Profile = {
  full_name: string | null;
  role: "cliente" | "staff" | "admin";
} | null;

const LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/menu", label: "Menú" },
  { href: "/sobre-nosotros", label: "Sobre nosotros" },
  { href: "/blog", label: "Blog" },
  { href: "/contacto", label: "Contacto" },
];

export function SiteHeader({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-brand-divider bg-brand-night/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:py-4">
        <Link href="/" className="text-lg font-extrabold uppercase tracking-tight text-brand-white">
          Sabor <span className="text-brand-olive">al Instante</span>
        </Link>

        <nav
          aria-label="Principal"
          className="order-last flex w-full items-center gap-x-4 overflow-x-auto whitespace-nowrap text-sm font-semibold text-brand-gray [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:order-none sm:w-auto sm:flex-wrap sm:gap-x-5 sm:gap-y-2 sm:overflow-visible sm:whitespace-normal"
        >
          {LINKS.map((l) => {
            const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={`transition-colors hover:text-brand-olive ${active ? "text-brand-olive" : ""}`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          {profile ? (
            <UserMenu profile={profile} />
          ) : (
            <Link href="/login" className="text-sm font-semibold text-brand-gray hover:text-brand-olive">
              Ingresar
            </Link>
          )}
          <Link
            href="/reservar"
            className="rounded-full bg-brand-olive px-4 py-2 text-sm font-bold text-brand-carbon transition duration-300 hover:bg-brand-white active:scale-[0.98] sm:px-5 sm:py-2.5"
          >
            Reservar
          </Link>
        </div>
      </div>
    </header>
  );
}
