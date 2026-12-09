"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ADMIN_NAV, CloseIcon, HomeIcon, MenuIcon } from "./admin-nav";

type AdminShellProps = {
  userName: string;
  /** Botón de cerrar sesión (viene del servidor para reutilizar `LogoutButton`). */
  logout: ReactNode;
  children: ReactNode;
};

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

const LINK_BASE =
  "relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring";

/**
 * Estructura del panel: barra lateral fija desde 993 px y, en pantallas menores,
 * barra superior con menú tipo cajón. Usa los tokens semánticos `sidebar-*` (cambian con el tema)
 * y el oliva de marca solo como indicador de la sección activa.
 */
export function AdminShell({ userName, logout, children }: AdminShellProps) {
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
      <div className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-sidebar-border bg-sidebar px-4 text-sidebar-foreground min-[993px]:hidden">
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
        <span className="font-semibold lowercase">sabor al instante</span>
        <span className="rounded-full bg-brand-olive px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-brand-carbon">
          Admin
        </span>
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
        <div className="flex h-14 items-center justify-between gap-2 border-b border-sidebar-border px-4 min-[993px]:h-16">
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold lowercase">sabor al instante</span>
            <span className="rounded-full bg-brand-olive px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-brand-carbon">
              Admin
            </span>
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

        <nav aria-label="Administración" className="flex-1 overflow-y-auto p-3">
          <ul className="flex flex-col gap-1">
            {ADMIN_NAV.map((item) => {
              if (item.soon) {
                return (
                  <li key={item.href}>
                    <span
                      aria-disabled="true"
                      className={`${LINK_BASE} cursor-not-allowed text-muted-foreground`}
                    >
                      {item.icon}
                      <span className="flex-1">{item.label}</span>
                      <span className="rounded-full border border-sidebar-border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide">
                        Pronto
                      </span>
                    </span>
                  </li>
                );
              }

              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`${LINK_BASE} ${
                      active
                        ? "bg-sidebar-accent text-sidebar-accent-foreground"
                        : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    }`}
                  >
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-2 left-0 w-1 rounded-r bg-brand-olive"
                      />
                    ) : null}
                    {item.icon}
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 border-t border-sidebar-border p-4">
          <Link
            href="/"
            className={`${LINK_BASE} hover:bg-sidebar-accent hover:text-sidebar-accent-foreground`}
          >
            <HomeIcon />
            Ver el sitio
          </Link>
          <div className="px-1">
            <p className="truncate text-sm font-semibold">{userName}</p>
            <p className="text-xs text-muted-foreground">Administrador</p>
          </div>
          {logout}
        </div>
      </aside>

      {/* Contenido: cada página aporta su propio <main> */}
      <div id="contenido-admin" tabIndex={-1} className="min-[993px]:pl-64 focus:outline-none">
        {children}
      </div>
    </div>
  );
}
