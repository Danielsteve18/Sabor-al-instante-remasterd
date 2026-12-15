"use client";

import { useActionState } from "react";
import { cambiarRol, type RolState } from "@/app/admin/usuarios/actions";
import type { Role } from "@/types/database";

export type UsuarioAdmin = {
  id: string;
  full_name: string | null;
  email: string | null;
  phone: string | null;
  role: Role;
  created_at: string;
};

const OPCIONES: { value: Role; label: string }[] = [
  { value: "cliente", label: "Cliente" },
  { value: "staff", label: "Staff" },
  { value: "admin", label: "Administrador" },
];

const INSIGNIA: Record<Role, string> = {
  cliente: "border-border text-muted-foreground",
  staff: "border-primary text-primary",
  admin: "border-primary bg-primary text-primary-foreground",
};

const AVATAR: Record<Role, string> = {
  cliente: "bg-muted text-muted-foreground",
  staff: "bg-primary/15 text-primary",
  admin: "bg-primary text-primary-foreground",
};

export function UsuarioFila({
  usuario,
  esYo,
  alta,
}: {
  usuario: UsuarioAdmin;
  /** El admin con sesión: no puede degradarse a sí mismo. */
  esYo: boolean;
  /** Fecha de registro ya formateada. */
  alta: string;
}) {
  const [estado, enviar, guardando] = useActionState<RolState, FormData>(cambiarRol, null);
  const idSelect = `rol-${usuario.id}`;
  const etiqueta = OPCIONES.find((o) => o.value === usuario.role)?.label ?? usuario.role;
  const iniciales = (usuario.full_name ?? "?")
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase())
    .join("")

  return (
    <li className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition hover:shadow-md">
      <div className="flex flex-wrap items-center gap-3 px-5 py-4">
        <span
          aria-hidden="true"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold ${AVATAR[usuario.role]}`}
        >
          {iniciales || "?"}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">
            {usuario.full_name || "Sin nombre"}
            {esYo && (
              <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                tú
              </span>
            )}
          </p>
          {usuario.email && <p className="truncate text-sm text-muted-foreground">{usuario.email}</p>}
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            <span>Registro: {alta}</span>
            {usuario.phone && <span>{usuario.phone}</span>}
          </p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${INSIGNIA[usuario.role]}`}
        >
          {etiqueta}
        </span>
      </div>

      <div className="border-t border-border bg-muted/40 px-5 py-3">
        {esYo ? (
          <p className="text-sm text-muted-foreground">
            No puedes cambiar tu propio rol. Pídeselo a otro administrador.
          </p>
        ) : (
          <form action={enviar} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="user_id" value={usuario.id} />
            <div className="flex flex-col gap-1">
              <label htmlFor={idSelect} className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Cambiar rol
              </label>
              <select
                id={idSelect}
                name="role"
                defaultValue={usuario.role}
                className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {OPCIONES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={guardando}
              aria-busy={guardando}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              {guardando ? "Guardando…" : "Guardar"}
            </button>
          </form>
        )}

        <div aria-live="polite" className="mt-2 text-sm">
          {estado?.error && <p className="text-destructive">{estado.error}</p>}
          {estado?.ok && <p className="text-primary">{estado.ok}</p>}
        </div>
      </div>
    </li>
  );
}
