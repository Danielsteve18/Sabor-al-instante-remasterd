import "server-only";
import { createClient } from "@/lib/supabase/server";

export const BUCKET_PLATOS = "dish-images";
export const TAMANO_MAXIMO = 2 * 1024 * 1024; // 2 MB
const TIPOS_PERMITIDOS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export type ResultadoSubida = { ok: true; url: string } | { ok: false; error: string };

/** Valida tipo y tamaño. Devuelve el mensaje de error o null si es válida. */
export function validarImagen(file: File | null): string | null {
  if (!file || file.size === 0) return "Selecciona una imagen.";
  if (!TIPOS_PERMITIDOS[file.type]) return "Formato no permitido. Usa JPG, PNG o WEBP.";
  if (file.size > TAMANO_MAXIMO) return "La imagen pesa más de 2 MB.";
  return null;
}

/**
 * Sube la imagen al bucket público y guarda su URL pública en dishes.image_url.
 * Solo staff o admin: se verifica aquí y también en las políticas de Storage y RLS.
 */
export async function subirImagenPlato(dishId: number, file: File | null): Promise<ResultadoSubida> {
  const errorValidacion = validarImagen(file);
  if (errorValidacion || !file) return { ok: false, error: errorValidacion ?? "Selecciona una imagen." };

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Inicia sesión como administrador." };

  const { data: perfil } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (perfil?.role !== "admin" && perfil?.role !== "staff") return { ok: false, error: "Solo el personal del restaurante puede subir imágenes." };

  // Nombre único: evita sobrescribir y que el navegador muestre una versión vieja en caché.
  const ruta = `platos/${dishId}-${Date.now()}.${TIPOS_PERMITIDOS[file.type]}`;
  const { error: errorSubida } = await supabase.storage
    .from(BUCKET_PLATOS)
    .upload(ruta, file, { contentType: file.type, cacheControl: "3600", upsert: false });
  if (errorSubida) {
    console.error("Error al subir a Storage:", errorSubida.message);
    return { ok: false, error: "No se pudo subir la imagen." };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_PLATOS).getPublicUrl(ruta);

  const { data: actualizados, error: errorUpdate } = await supabase
    .from("dishes")
    .update({ image_url: publicUrl })
    .eq("id", dishId)
    .select("id");

  if (errorUpdate || !actualizados?.length) {
    await supabase.storage.from(BUCKET_PLATOS).remove([ruta]); // No dejar archivos huérfanos.
    return { ok: false, error: "No se pudo guardar la imagen en el plato." };
  }

  return { ok: true, url: publicUrl };
}
