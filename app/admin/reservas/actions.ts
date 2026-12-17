"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

type Destino = "confirmada" | "cancelada";

/** Solo vuelve a rutas del propio módulo (evita redirigir a otro sitio). */
function rutaVolver(valor: FormDataEntryValue | null): string {
  const ruta = typeof valor === "string" ? valor : "";
  return ruta.startsWith("/admin/reservas") ? ruta : "/admin/reservas";
}

/** Agrega ?ok=... o ?error=... conservando los filtros. Solo códigos fijos, nunca texto libre. */
function conAviso(ruta: string, clave: "ok" | "error", valor: string): string {
  const url = new URL(ruta, "http://localhost");
  url.searchParams.delete("ok");
  url.searchParams.delete("error");
  url.searchParams.set(clave, valor);
  return `${url.pathname}${url.search}`;
}

async function cambiarEstado(formData: FormData, nuevo: Destino) {
  const volver = rutaVolver(formData.get("volver"));
  const id = Number(formData.get("id"));

  const role = await getCurrentRole();
  if (!role) redirect("/login?next=/admin/reservas");
  if (role !== "admin" && role !== "staff") redirect(conAviso(volver, "error", "permiso"));
  if (!Number.isInteger(id) || id <= 0) redirect(conAviso(volver, "error", "fallo"));

  // Confirmar solo desde pendiente; cancelar desde pendiente o confirmada.
  // La base de datos también lo exige (trigger reservations_enforce_rules).
  const desde = nuevo === "confirmada" ? ["pendiente"] : ["pendiente", "confirmada"];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("reservations")
    .update({ status: nuevo })
    .eq("id", id)
    .in("status", desde)
    .select("id");

  let destino: string;
  if (error) {
    console.error("cambiarEstado:", error.code, error.message);
    destino = conAviso(
      volver,
      "error",
      error.message === "reserva_transicion_invalida" ? "transicion" : "fallo",
    );
  } else if (!data || data.length === 0) {
    // Alguien más la cambió antes, o ya no existe.
    destino = conAviso(volver, "error", "cambio");
  } else {
    destino = conAviso(volver, "ok", nuevo);
  }

  revalidatePath("/admin/reservas");
  revalidatePath(`/admin/reservas/${id}`);
  redirect(destino);
}

export async function confirmarReserva(formData: FormData) {
  await cambiarEstado(formData, "confirmada");
}

export async function cancelarReserva(formData: FormData) {
  await cambiarEstado(formData, "cancelada");
}
