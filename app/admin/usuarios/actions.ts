"use server";

import { revalidatePath } from "next/cache";
import { getCurrentRole } from "@/lib/auth";
import { ETIQUETA_ROL, esRol, esUuid, mensajeErrorRol } from "@/lib/admin/usuarios";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export type RolState = { error?: string; ok?: string } | null;

/**
 * Cambia el rol de un usuario (SAB-52).
 * La validación real vive en la base de datos (set_user_role): solo admin, rol válido
 * y sin auto-degradación. Aquí se repiten las reglas para dar un mensaje claro antes de llamar.
 */
export async function cambiarRol(_prev: RolState, formData: FormData): Promise<RolState> {
  if ((await getCurrentRole()) !== "admin") {
    return { error: "No tienes permiso para cambiar roles." };
  }

  const userId = formData.get("user_id");
  const nuevoRol = formData.get("role");
  if (!esUuid(userId)) return { error: "Usuario no válido." };
  if (!esRol(nuevoRol)) return { error: "Ese rol no es válido." };

  const yo = await getSessionUser();
  if (yo?.id === userId && nuevoRol !== "admin") {
    return { error: "No puedes quitarte tu propio rol de administrador." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_user_role", {
    target_user: userId,
    new_role: nuevoRol,
  });

  if (error) {
    console.error("cambiarRol:", error.code, error.message);
    return { error: mensajeErrorRol(error.code, error.message) };
  }

  revalidatePath("/admin/usuarios");
  return { ok: `Rol cambiado a ${ETIQUETA_ROL[nuevoRol]}.` };
}
