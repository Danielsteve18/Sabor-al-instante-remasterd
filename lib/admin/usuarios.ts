import "server-only";
import type { Role } from "@/types/database";

/** Roles en el orden en que se muestran en el panel. */
export const ROLES: readonly Role[] = ["cliente", "staff", "admin"];

export const ETIQUETA_ROL: Record<Role, string> = {
  cliente: "Cliente",
  staff: "Staff",
  admin: "Administrador",
};

export function esRol(valor: unknown): valor is Role {
  return typeof valor === "string" && (ROLES as readonly string[]).includes(valor);
}

/** UUID v1–v5 (los id de auth.users). Evita mandar basura a la base de datos. */
export function esUuid(valor: unknown): valor is string {
  return (
    typeof valor === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(valor)
  );
}

/**
 * Traduce los errores de public.set_user_role (0003_roles.sql) a mensajes para el admin.
 * 42501 = sin permiso o intento de auto-degradación · 22023 = rol no válido · P0002 = no existe el perfil.
 */
export function mensajeErrorRol(code: string | undefined, message: string | undefined): string {
  if (code === "42501") {
    return message?.includes("propio rol")
      ? "No puedes quitarte tu propio rol de administrador."
      : "No tienes permiso para cambiar roles.";
  }
  if (code === "22023") return "Ese rol no es válido.";
  if (code === "P0002") return "Ese usuario ya no existe.";
  return "No pudimos cambiar el rol. Intenta de nuevo.";
}
