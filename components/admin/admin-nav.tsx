import type { ReactNode } from "react";

/** Iconos de línea (estilo Feather). Decorativos: siempre con aria-hidden. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-5 w-5 shrink-0"
    >
      {children}
    </svg>
  );
}

export const DashboardIcon = () => (
  <Icon>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </Icon>
);

export const ImageIcon = () => (
  <Icon>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </Icon>
);

export const TagIcon = () => (
  <Icon>
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </Icon>
);

export const CalendarIcon = () => (
  <Icon>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" />
    <line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </Icon>
);

export const MailIcon = () => (
  <Icon>
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </Icon>
);

export const MessageIcon = () => (
  <Icon>
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </Icon>
);

export const UsersIcon = () => (
  <Icon>
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Icon>
);

export const HomeIcon = () => (
  <Icon>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </Icon>
);

export const MenuIcon = () => (
  <Icon>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Icon>
);

export type AdminNavGroup = "Resumen" | "Catálogo" | "Operación" | "Contenido" | "Sistema";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: ReactNode;
  group: AdminNavGroup;
  /** Clave para badges con conteo (pendientes/nuevos). Opcional. */
  badge?: "reservasPendientes" | "mensajesNuevos";
  /** Solo lo ve el rol admin (staff no). */
  soloAdmin?: boolean;
};

export const ADMIN_NAV: AdminNavItem[] = [
  { label: "Resumen", href: "/admin", icon: <DashboardIcon />, group: "Resumen" },
  { label: "Platos", href: "/admin/platos", icon: <ImageIcon />, group: "Catálogo" },
  { label: "Categorías", href: "/admin/categorias", icon: <DashboardIcon />, group: "Catálogo" },
  { label: "Ofertas", href: "/admin/ofertas", icon: <TagIcon />, group: "Catálogo" },
  { label: "Reservas", href: "/admin/reservas", icon: <CalendarIcon />, group: "Operación", badge: "reservasPendientes" },
  { label: "Mensajes", href: "/admin/mensajes", icon: <MailIcon />, group: "Operación", badge: "mensajesNuevos" },
  { label: "Blog", href: "/admin/posts", icon: <MessageIcon />, group: "Contenido" },
  { label: "Testimonios", href: "/admin/testimonios", icon: <UsersIcon />, group: "Contenido" },
  { label: "Usuarios", href: "/admin/usuarios", icon: <UsersIcon />, group: "Sistema", soloAdmin: true },
];
