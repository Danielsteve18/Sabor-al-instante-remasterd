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

  return (
    <li className="rounded-lg border border-border bg-card p-4 text-card-foreground">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-semibold">
            {usuario.full_name || "Sin nombre"}
            {esYo && <span className="ml-2 text-sm font-normal text-muted-foreground">(tú)</span>}
          </p>
          {usuario.email && <p className="break-all text-sm text-muted-foreground">{usuario.email}</p>}
          <p className="text-xs text-muted-foreground">
            {usuario.phone ? `${usuario.phone} · ` : ""}Registro: {alta}
          </p>
        </div>
        <span
          className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${INSIGNIA[usuario.role]}`}
        >
          {etiqueta}
        </span>
      </div>

      {esYo ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No puedes cambiar tu propio rol. Pídeselo a otro administrador.
        </p>
      ) : (
        <form action={enviar} className="mt-3 flex flex-wrap items-end gap-3">
          <input type="hidden" name="user_id" value={usuario.id} />
          <div>
            <label htmlFor={idSelect} className="text-sm font-medium">
              Cambiar rol
            </label>
            <select
              id={idSelect}
              name="role"
              defaultValue={usuario.role}
              className="mt-1 block rounded-md border border-input bg-background px-3 py-2 text-foreground"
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
            className="rounded-md bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-60"
          >
            {guardando ? "Guardando…" : "Guardar"}
          </button>
        </form>
      )}

      <div aria-live="polite" className="mt-2 text-sm">
        {estado?.error && <p className="text-destructive">{estado.error}</p>}
        {estado?.ok && <p className="text-muted-foreground">{estado.ok}</p>}
      </div>
    </li>
  );
}
