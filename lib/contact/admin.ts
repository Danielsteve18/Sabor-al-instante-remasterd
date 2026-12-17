import "server-only";
import { createClient, getProfile, getSessionUser } from "@/lib/supabase/server";

export const ESTADOS = ["nuevo", "atendido"] as const;
export type EstadoMensaje = (typeof ESTADOS)[number];

export type MensajeContacto = {
  id: number;
  name: string;
  email: string;
  message: string;
  status: EstadoMensaje;
  created_at: string;
  attended_at: string | null;
};

const COLUMNAS = "id, name, email, message, status, created_at, attended_at";

export function esEstado(v: unknown): v is EstadoMensaje {
  return typeof v === "string" && (ESTADOS as readonly string[]).includes(v);
}

/** 401 sin sesión, 403 si no es staff ni admin. RLS lo vuelve a exigir en la base. */
export async function verificarAdmin(): Promise<{ ok: true } | { ok: false; status: 401 | 403; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, status: 401, error: "Inicia sesión como administrador." };
  const perfil = await getProfile();
  if (perfil?.role !== "admin" && perfil?.role !== "staff") {
    return { ok: false, status: 403, error: "Solo el personal del restaurante puede gestionar los mensajes." };
  }
  return { ok: true };
}

/** Listado paginado, del más reciente al más antiguo. */
export async function listarMensajes(opciones: { pagina: number; tamano: number; estado?: EstadoMensaje }) {
  const { pagina, tamano, estado } = opciones;
  const desde = (pagina - 1) * tamano;
  const supabase = await createClient();

  let consulta = supabase.from("contact_messages").select(COLUMNAS, { count: "exact" });
  if (estado) consulta = consulta.eq("status", estado);

  const { data, error, count } = await consulta
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(desde, desde + tamano - 1);

  // PGRST103: se pidió una página después de la última → página vacía.
  if (error && error.code !== "PGRST103") {
    console.error("Error listando mensajes:", error.message);
    return { ok: false as const };
  }

  const total = count ?? 0;
  return {
    ok: true as const,
    mensajes: (data ?? []) as MensajeContacto[],
    paginacion: { pagina, tamano, total, totalPaginas: Math.max(1, Math.ceil(total / tamano)) },
  };
}

/** Cambia el estado. Al marcar "atendido" guarda la fecha; al volver a "nuevo" la borra. */
export async function cambiarEstadoMensaje(id: number, estado: EstadoMensaje) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ status: estado, attended_at: estado === "atendido" ? new Date().toISOString() : null })
    .eq("id", id)
    .select(COLUMNAS)
    .maybeSingle();

  if (error) {
    console.error("Error cambiando estado:", error.message);
    return { ok: false as const, status: 500, error: "No se pudo actualizar el mensaje." };
  }
  if (!data) return { ok: false as const, status: 404, error: "Mensaje no encontrado." };
  return { ok: true as const, mensaje: data as MensajeContacto };
}
