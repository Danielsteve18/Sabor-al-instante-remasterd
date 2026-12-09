"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { subirImagenPlato, validarImagen } from "@/lib/storage";
import { borrarImagenDelBucket, esAdmin, leerPlato, type PlatoFormState } from "@/lib/dishes/admin";

const SIN_PERMISO: PlatoFormState = { error: "Solo un administrador puede gestionar platos." };

function imagenDe(formData: FormData): File | null {
  const f = formData.get("imagen");
  return f instanceof File && f.size > 0 ? f : null;
}

function volver(mensaje: string, tipo: "ok" | "error" = "ok"): never {
  revalidatePath("/", "layout"); // Menú, home y admin ven el cambio.
  redirect(`/admin/platos?${tipo}=${encodeURIComponent(mensaje)}`);
}

export async function crearPlato(_prev: PlatoFormState, formData: FormData): Promise<PlatoFormState> {
  if (!(await esAdmin())) return SIN_PERMISO;

  const { errores, fila, values } = await leerPlato(formData);
  const imagen = imagenDe(formData);
  if (imagen) {
    const e = validarImagen(imagen);
    if (e) errores.imagen = e;
  }
  if (Object.keys(errores).length) return { fieldErrors: errores, values };

  const supabase = await createClient();
  const { data, error } = await supabase.from("dishes").insert(fila).select("id").single();
  if (error || !data) {
    console.error("Error creando plato:", error?.message);
    return { error: "No se pudo crear el plato.", values };
  }

  if (imagen) {
    const r = await subirImagenPlato(data.id, imagen);
    if (!r.ok) volver(`Plato creado, pero la imagen falló: ${r.error}`, "error");
  }
  volver(`Plato "${fila.name}" creado.`);
}

export async function actualizarPlato(id: number, _prev: PlatoFormState, formData: FormData): Promise<PlatoFormState> {
  if (!(await esAdmin())) return SIN_PERMISO;

  const { errores, fila, values } = await leerPlato(formData);
  const imagen = imagenDe(formData);
  if (imagen) {
    const e = validarImagen(imagen);
    if (e) errores.imagen = e;
  }
  if (Object.keys(errores).length) return { fieldErrors: errores, values };

  const supabase = await createClient();
  const { data: anterior } = await supabase.from("dishes").select("image_url").eq("id", id).maybeSingle();
  if (!anterior) return { error: "El plato ya no existe.", values };

  const { error } = await supabase.from("dishes").update(fila).eq("id", id);
  if (error) {
    console.error("Error actualizando plato:", error.message);
    return { error: "No se pudo guardar el plato.", values };
  }

  if (imagen) {
    const r = await subirImagenPlato(id, imagen);
    if (!r.ok) volver(`Datos guardados, pero la imagen falló: ${r.error}`, "error");
    await borrarImagenDelBucket(anterior.image_url as string | null); // La anterior ya no se usa.
  }
  volver(`Plato "${fila.name}" actualizado.`);
}

export async function eliminarPlato(formData: FormData) {
  if (!(await esAdmin())) volver("Solo un administrador puede eliminar platos.", "error");

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) volver("Plato no válido.", "error");

  const supabase = await createClient();
  const { data, error } = await supabase.from("dishes").delete().eq("id", id).select("name, image_url").maybeSingle();
  if (error || !data) {
    if (error) console.error("Error eliminando plato:", error.message);
    volver("No se pudo eliminar el plato.", "error");
  }

  await borrarImagenDelBucket(data.image_url as string | null);
  volver(`Plato "${data.name}" eliminado.`);
}
