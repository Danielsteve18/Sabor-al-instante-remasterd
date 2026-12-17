"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ADMIN_NAV, CloseIcon, HomeIcon, MenuIcon, type AdminNavGroup } from "./admin-nav";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

const GRUPOS: AdminNavGroup[] = ["Resumen", "Catálogo", "Operación", "Contenido", "Sistema"];

type AdminShellProps = {
  userName: string;
  /** Rol de quien usa el panel. Staff no ve las secciones marcadas `soloAdmin`. */
  role: "staff" | "admin";
  /** Botón de cerrar sesión (viene del servidor para reutilizar `LogoutButton`). */
  logout: ReactNode;
  children: ReactNode;
  /** Conteos para badges del nav (pendientes/nuevos). Vienen del servidor. */
  badges?: { reservasPendientes?: number; mensajesNuevos?: number };
};

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

function tituloActual(pathname: string) {
  const item = ADMIN_NAV.find((i) => isActive(pathname, i.href));
  return item?.label ?? "Administración";
}

const LINK_BASE =
  "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring";

/**
 * Estructura del panel: barra lateral fija desde 993 px y, en pantallas menores,
 * barra superior con menú tipo cajón. Usa los tokens semánticos `sidebar-*` (cambian con el tema)
 * y el oliva de marca solo como indicador de la sección activa.
 */
export function AdminShell({ userName, role, logout, children, badges = {} }: AdminShellProps) {
  const nav = ADMIN_NAV.filter((i) => role === "admin" || !i.soloAdmin);
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // Cajón abierto: Escape lo cierra, la página de fondo no se desplaza y el foco entra al cajón.
  useEffect(() => {
    if (!open) return;
    const opener = openButton.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButton.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, [open]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#contenido-admin"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:font-semibold focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>

      {/* Barra superior (solo pantallas menores a 993 px) */}
      <div className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-sidebar-border bg-sidebar/95 px-4 text-sidebar-foreground backdrop-blur min-[993px]:hidden">
        <button
          ref={openButton}
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir menú de administración"
          aria-expanded={open}
          aria-controls="admin-sidebar"
          className="rounded-md p-2 hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <MenuIcon />
        </button>
        <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-olive text-brand-carbon">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-4 w-4">
            <path d="M12 3c-3.5 0-6.5 2.2-6.5 5 0 1.6.9 3 2.4 3.9L7 20h10l-.9-8.1c1.5-.9 2.4-2.3 2.4-3.9 0-2.8-3-5-6.5-5Z" />
          </svg>
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold leading-tight">Sabor al Instante</p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Administración</p>
        </div>
        <ThemeToggle />
      </div>

      {/* Fondo oscuro del cajón (móvil) */}
      {open ? (
        <button
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 min-[993px]:hidden"
        />
      ) : null}

      {/* Barra lateral */}
      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 min-[993px]:visible min-[993px]:translate-x-0 ${
          open ? "translate-x-0" : "max-[992px]:invisible max-[992px]:-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between gap-3 border-b border-sidebar-border px-4 min-[993px]:h-16">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-olive text-brand-carbon">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5">
                <path d="M12 3c-3.5 0-6.5 2.2-6.5 5 0 1.6.9 3 2.4 3.9L7 20h10l-.9-8.1c1.5-.9 2.4-2.3 2.4-3.9 0-2.8-3-5-6.5-5Z" />
                <path d="M9 7h.01M12 6h.01M15 7h.01" />
              </svg>
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold lowercase text-sidebar-foreground">sabor al instante</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Panel admin</p>
            </div>
          </div>
          <button
            ref={closeButton}
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar menú de administración"
            className="rounded-md p-2 hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring min-[993px]:hidden"
          >
            <CloseIcon />
          </button>
        </div>

        <nav aria-label="Administración" className="flex-1 overflow-y-auto px-3 py-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
          {GRUPOS.map((grupo) => {
            const items = nav.filter((i) => i.group === grupo);
            if (items.length === 0) return null;
            return (
              <div key={grupo} className="mb-5">
                {grupo !== "Resumen" && (
                  <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground/60">
                    {grupo}
                  </p>
                )}
                <ul className="flex flex-col gap-1">
                  {items.map((item) => {
                    const active = isActive(pathname, item.href);
                    const badgeCount =
                      item.badge === "reservasPendientes"
                        ? badges.reservasPendientes
                        : item.badge === "mensajesNuevos"
                          ? badges.mensajesNuevos
                          : undefined;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={`${LINK_BASE} ${
                            active
                              ? "bg-brand-olive/15 text-sidebar-accent-foreground ring-1 ring-brand-olive/20"
                              : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                          }`}
                        >
                          {active && (
                            <span
                              aria-hidden="true"
                              className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand-olive"
                            />
                          )}
                          <span className={active ? "text-brand-olive" : ""}>{item.icon}</span>
                          <span className="flex-1">{item.label}</span>
                          {badgeCount !== undefined && badgeCount > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-olive px-1.5 text-[11px] font-extrabold text-brand-carbon">
                              {badgeCount > 99 ? "99+" : badgeCount}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        <div className="flex flex-col gap-2 border-t border-sidebar-border p-4">
          <Link
            href="/"
            className={`${LINK_BASE} hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`}
          >
            <HomeIcon />
            Ver el sitio
          </Link>
          <div className="mt-1 flex items-center gap-3 rounded-lg bg-sidebar-accent/60 px-3 py-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-olive/20 text-sm font-bold text-brand-olive">
              {(userName.trim()[0] ?? "A").toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{userName}</p>
              <p className="text-xs text-muted-foreground">{role === "admin" ? "Administrador" : "Staff"}</p>
            </div>
          </div>
          {logout}
        </div>
      </aside>

      {/* Contenido: cada página aporta su propio <main> */}
      <div id="contenido-admin" tabIndex={-1} className="min-[993px]:pl-64 focus:outline-none">
        <div className="sticky top-0 z-10 hidden h-16 items-center justify-between border-b border-border/70 bg-background/90 px-6 backdrop-blur min-[993px]:flex lg:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Panel de administración</p>
            <p className="text-sm font-semibold text-foreground">{tituloActual(pathname)}</p>
          </div>
          <div className="flex items-center gap-2">
            {(badges.reservasPendientes ?? 0) > 0 && (
              <Link href="/admin/reservas?estado=pendiente" className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-600 transition hover:bg-amber-500/15">
                {badges.reservasPendientes} pendiente{badges.reservasPendientes === 1 ? "" : "s"}
              </Link>
            )}
            {(badges.mensajesNuevos ?? 0) > 0 && (
              <Link href="/admin/mensajes" className="rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-600 transition hover:bg-sky-500/15">
                {badges.mensajesNuevos} mensaje{badges.mensajesNuevos === 1 ? "" : "s"} nuevo{badges.mensajesNuevos === 1 ? "" : "s"}
              </Link>
            )}
            <ThemeToggle />
            <Link href="/" className="rounded-lg border border-input px-3 py-1.5 text-xs font-semibold text-foreground transition hover:bg-muted">
              Ver sitio
            </Link>
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
