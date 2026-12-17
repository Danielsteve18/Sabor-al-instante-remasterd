"use server";

import { revalidatePath } from "next/cache";
import { getCurrentRole } from "@/lib/auth";
import { slugify } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

export type CategoriaState = {
  error?: string;
  ok?: string;
  fieldErrors?: { name?: string; sort_order?: string };
  /** Lo que escribió la persona, para no perderlo si hubo un error. */
  values?: { name: string; sort_order: string; active: boolean };
} | null;

type Supabase = Awaited<ReturnType<typeof createClient>>;

const NOMBRE_MIN = 2;
const NOMBRE_MAX = 60;
const ERROR_GENERAL = "No pudimos guardar los cambios. Intenta de nuevo.";

/** Devuelve el cliente solo si hay un staff o admin con sesión (la base de datos lo exige igual por RLS). */
async function clienteAdmin(): Promise<Supabase | null> {
  const role = await getCurrentRole();
  return role === "admin" || role === "staff" ? createClient() : null;
}

function leerCampos(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim().replace(/\s+/g, " "),
    sortOrderRaw: String(formData.get("sort_order") ?? "").trim(),
    active: formData.get("active") === "on",
  };
}

function validar(
  campos: ReturnType<typeof leerCampos>,
  opciones: { ordenObligatorio: boolean },
) {
  const fieldErrors: NonNullable<CategoriaState>["fieldErrors"] = {};
  let sortOrder: number | null = null;

  if (campos.name.length < NOMBRE_MIN || campos.name.length > NOMBRE_MAX) {
    fieldErrors.name = `El nombre debe tener entre ${NOMBRE_MIN} y ${NOMBRE_MAX} caracteres.`;
  }

  if (campos.sortOrderRaw === "") {
    if (opciones.ordenObligatorio) fieldErrors.sort_order = "Escribe el orden.";
  } else {
    const n = Number(campos.sortOrderRaw);
    if (Number.isInteger(n) && n >= 0 && n <= 10000) sortOrder = n;
    else fieldErrors.sort_order = "Debe ser un entero entre 0 y 10000.";
  }

  return { fieldErrors, sortOrder };
}

/** Comparación sin distinguir mayúsculas: "Postres" y "postres" cuentan como el mismo nombre. */
async function nombreRepetido(supabase: Supabase, name: string, excluirId?: number) {
  let consulta = supabase
    .from("categories")
    .select("id")
    .ilike("name", name.replace(/[\\%_]/g, "\\$&"))
    .limit(1);
  if (excluirId !== undefined) consulta = consulta.neq("id", excluirId);
  const { data } = await consulta;
  return (data?.length ?? 0) > 0;
}

function refrescar() {
  revalidatePath("/admin/categorias");
  revalidatePath("/menu");
  revalidatePath("/");
}

export async function crearCategoria(
  _prev: CategoriaState,
  formData: FormData,
): Promise<CategoriaState> {
  const supabase = await clienteAdmin();
  if (!supabase) return { error: "No tienes permiso para gestionar categorías." };

  const campos = leerCampos(formData);
  const values = { name: campos.name, sort_order: campos.sortOrderRaw, active: campos.active };
  const { fieldErrors, sortOrder } = validar(campos, { ordenObligatorio: false });
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors, values };

  const slug = slugify(campos.name);
  if (!slug) return { fieldErrors: { name: "Usa letras o números en el nombre." }, values };

  if (await nombreRepetido(supabase, campos.name)) {
    return { fieldErrors: { name: "Ya existe una categoría con ese nombre." }, values };
  }
  const { data: mismoSlug } = await supabase.from("categories").select("id").eq("slug", slug).limit(1);
  if ((mismoSlug?.length ?? 0) > 0) {
    return { fieldErrors: { name: "Ya existe una categoría con un nombre equivalente." }, values };
  }

  let orden = sortOrder;
  if (orden === null) {
    const { data: ultima } = await supabase
      .from("categories")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    orden = (ultima?.sort_order ?? 0) + 1;
  }

  const { error } = await supabase
    .from("categories")
    .insert({ name: campos.name, slug, sort_order: orden, active: campos.active });

  if (error) {
    if (error.code === "23505") {
      return { fieldErrors: { name: "Ya existe una categoría con ese nombre." }, values };
    }
    console.error("crearCategoria:", error.code, error.message);
    return { error: ERROR_GENERAL, values };
  }

  refrescar();
  return { ok: `Categoría «${campos.name}» creada.` };
}

/** El slug no cambia al editar: así no se rompen los enlaces ni los anclajes del menú. */
export async function editarCategoria(
  _prev: CategoriaState,
  formData: FormData,
): Promise<CategoriaState> {
  const supabase = await clienteAdmin();
  if (!supabase) return { error: "No tienes permiso para gestionar categorías." };

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { error: "Categoría no válida." };

  const campos = leerCampos(formData);
  const values = { name: campos.name, sort_order: campos.sortOrderRaw, active: campos.active };
  const { fieldErrors, sortOrder } = validar(campos, { ordenObligatorio: true });
  if (Object.keys(fieldErrors).length > 0 || sortOrder === null) return { fieldErrors, values };

  if (await nombreRepetido(supabase, campos.name, id)) {
    return { fieldErrors: { name: "Ya existe una categoría con ese nombre." }, values };
  }

  const { data, error } = await supabase
    .from("categories")
    .update({ name: campos.name, sort_order: sortOrder, active: campos.active })
    .eq("id", id)
    .select("id");

  if (error) {
    if (error.code === "23505") {
      return { fieldErrors: { name: "Ya existe una categoría con ese nombre." }, values };
    }
    console.error("editarCategoria:", error.code, error.message);
    return { error: ERROR_GENERAL, values };
  }
  if (!data || data.length === 0) return { error: "La categoría ya no existe.", values };

  refrescar();
  return { ok: "Cambios guardados." };
}

export async function eliminarCategoria(
  _prev: CategoriaState,
  formData: FormData,
): Promise<CategoriaState> {
  const supabase = await clienteAdmin();
  if (!supabase) return { error: "No tienes permiso para gestionar categorías." };

  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return { error: "Categoría no válida." };

  const { count, error: errorConteo } = await supabase
    .from("dishes")
    .select("id", { count: "exact", head: true })
    .eq("category_id", id);
  if (errorConteo) {
    console.error("eliminarCategoria (conteo):", errorConteo.code, errorConteo.message);
    return { error: "No pudimos eliminar la categoría. Intenta de nuevo." };
  }
  if ((count ?? 0) > 0) {
    return {
      error: `Tiene ${count} ${count === 1 ? "plato" : "platos"}. Mueve los platos a otra categoría o desactívala en lugar de eliminarla.`,
    };
  }

  const { data, error } = await supabase.from("categories").delete().eq("id", id).select("id");
  if (error) {
    if (error.code === "23503") {
      return { error: "Todavía hay platos que usan esta categoría. Desactívala en lugar de eliminarla." };
    }
    console.error("eliminarCategoria:", error.code, error.message);
    return { error: "No pudimos eliminar la categoría. Intenta de nuevo." };
  }
  if (!data || data.length === 0) return { error: "La categoría ya no existe." };

  refrescar();
  return { ok: "Categoría eliminada." };
}
