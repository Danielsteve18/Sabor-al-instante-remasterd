import "server-only";
import { createClient, getProfile, getSessionUser } from "@/lib/supabase/server";
import { BUCKET_PLATOS } from "@/lib/storage";

export type Categoria = { id: number; name: string };
export type Plato = {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  available: boolean;
  categories: { name: string } | null;
};

type Campo = "name" | "description" | "price" | "category_id" | "imagen";
export type PlatoFormState = {
  error?: string;
  fieldErrors?: Partial<Record<Campo, string>>;
  values?: Record<string, string>;
} | null;

const COLUMNAS = "id, category_id, name, description, price, image_url, available, categories(name)";

/** Solo staff o admin. Las páginas y cada Server Action lo comprueban; RLS lo vuelve a exigir. */
export async function esAdmin(): Promise<boolean> {
  const user = await getSessionUser();
  if (!user) return false;
  const perfil = await getProfile();
  return perfil?.role === "admin" || perfil?.role === "staff";
}

export async function listarPlatos(): Promise<Plato[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("dishes").select(COLUMNAS).order("category_id").order("name");
  if (error) console.error("Error listando platos:", error.message);
  return (data ?? []) as unknown as Plato[];
}

export async function obtenerPlato(id: number): Promise<Plato | null> {
  const supabase = await createClient();
  const { data } = await supabase.from("dishes").select(COLUMNAS).eq("id", id).maybeSingle();
  return (data as unknown as Plato | null) ?? null;
}

export async function listarCategorias(): Promise<Categoria[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("id, name").order("sort_order");
  return (data ?? []) as Categoria[];
}

/** Lee y valida los campos del formulario. */
export async function leerPlato(formData: FormData) {
  const t = (k: string) => String(formData.get(k) ?? "").trim();
  const values = {
    name: t("name"),
    description: t("description"),
    price: t("price"),
    category_id: t("category_id"),
    available: formData.get("available") === "on" ? "on" : "",
  };
  const errores: Partial<Record<Campo, string>> = {};

  if (values.name.length < 2 || values.name.length > 100) errores.name = "El nombre debe tener entre 2 y 100 caracteres.";
  if (values.description.length > 500) errores.description = "La descripción no puede pasar de 500 caracteres.";

  const precio = Number(values.price.replace(",", "."));
  if (!Number.isFinite(precio) || precio <= 0 || precio > 1_000_000) errores.price = "Escribe un precio mayor que 0.";

  const categoryId = Number(values.category_id);
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    errores.category_id = "Elige una categoría.";
  } else {
    const supabase = await createClient();
    const { data } = await supabase.from("categories").select("id").eq("id", categoryId).maybeSingle();
    if (!data) errores.category_id = "Esa categoría no existe.";
  }

  const fila = {
    name: values.name,
    description: values.description || null,
    price: Math.round(precio * 100) / 100,
    category_id: categoryId,
    available: values.available === "on",
  };
  return { errores, fila, values };
}

/** Si la URL es del bucket, devuelve la ruta del archivo; si es local (/images/...), null. */
function rutaEnBucket(url: string | null): string | null {
  if (!url) return null;
  const marca = `/storage/v1/object/public/${BUCKET_PLATOS}/`;
  const i = url.indexOf(marca);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marca.length));
}

/** Borra del bucket una imagen que ya no se usa (no toca las de public/images). */
export async function borrarImagenDelBucket(url: string | null) {
  const ruta = rutaEnBucket(url);
  if (!ruta) return;
  const supabase = await createClient();
  const { error } = await supabase.storage.from(BUCKET_PLATOS).remove([ruta]);
  if (error) console.error("No se pudo borrar la imagen anterior:", error.message);
}
