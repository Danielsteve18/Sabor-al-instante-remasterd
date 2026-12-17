import "server-only";
import { createClient, getProfile, getSessionUser } from "@/lib/supabase/server";

export type Post = {
  id: number;
  author_id: string | null;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  cover_image_url: string | null;
  published: boolean;
  published_at: string | null;
  created_at: string;
};
export type PostResumen = Pick<Post, "id" | "title" | "slug" | "excerpt" | "cover_image_url" | "published_at">;

const COLUMNAS = "id, author_id, title, slug, excerpt, content, cover_image_url, published, published_at, created_at";
const COLUMNAS_LISTA = "id, title, slug, excerpt, cover_image_url, published_at";

type Campo = "title" | "slug" | "excerpt" | "content" | "cover_image_url" | "published";
export type Errores = Partial<Record<Campo, string>>;

/** 401 sin sesión, 403 si no es staff ni admin. RLS (posts_admin) lo vuelve a exigir. */
export async function exigirAdmin(): Promise<{ ok: true; userId: string } | { ok: false; status: 401 | 403; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, status: 401, error: "Inicia sesión como administrador." };
  const perfil = await getProfile();
  if (perfil?.role !== "admin" && perfil?.role !== "staff") return { ok: false, status: 403, error: "Solo el personal del restaurante puede gestionar el blog." };
  return { ok: true, userId: user.id };
}

/** "Ají de la Casa ¡Nuevo!" → "aji-de-la-casa-nuevo" */
export function slugify(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/, "");
}

/** Si el slug ya existe, agrega -2, -3… (sin contar el propio post al editar). */
async function slugUnico(base: string, excluirId?: number): Promise<string> {
  const supabase = await createClient();
  const { data } = await supabase.from("posts").select("id, slug").like("slug", `${base}%`);
  const usados = new Set((data ?? []).filter((p) => p.id !== excluirId).map((p) => p.slug as string));
  if (!usados.has(base)) return base;
  let n = 2;
  while (usados.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** Resumen automático cuando no se envía uno. */
function resumenDe(contenido: string): string {
  const limpio = contenido.replace(/\s+/g, " ").trim();
  return limpio.length <= 160 ? limpio : `${limpio.slice(0, 157).trimEnd()}…`;
}

function validar(entrada: Record<string, unknown>, parcial: boolean) {
  const errores: Errores = {};
  const fila: Record<string, unknown> = {};
  const viene = (c: Campo) => entrada[c] !== undefined;

  if (!parcial || viene("title")) {
    const t = texto(entrada.title);
    if (t.length < 3 || t.length > 150) errores.title = "El título debe tener entre 3 y 150 caracteres.";
    else fila.title = t;
  }
  if (!parcial || viene("content")) {
    const c = texto(entrada.content);
    if (c.length < 20) errores.content = "El contenido debe tener al menos 20 caracteres.";
    else fila.content = c;
  }
  if (viene("excerpt")) {
    const e = texto(entrada.excerpt);
    if (e.length > 300) errores.excerpt = "El resumen no puede pasar de 300 caracteres.";
    else fila.excerpt = e || null;
  }
  if (viene("slug")) {
    const s = slugify(texto(entrada.slug));
    if (!s) errores.slug = "Slug inválido: usa letras, números y guiones.";
    else fila.slug = s;
  }
  if (viene("cover_image_url")) {
    const u = texto(entrada.cover_image_url);
    if (u && !/^(https?:\/\/|\/)/.test(u)) errores.cover_image_url = "La imagen debe ser una URL (https://…) o una ruta que empiece por /.";
    else fila.cover_image_url = u || null;
  }
  if (viene("published")) {
    if (typeof entrada.published !== "boolean") errores.published = "published debe ser true o false.";
    else fila.published = entrada.published;
  }
  return { errores, fila };
}

type Fallo = { ok: false; status: number; error?: string; fieldErrors?: Errores };

function traducir(error: { code?: string; message: string }): Fallo {
  if (error.code === "23505") return { ok: false, status: 409, fieldErrors: { slug: "Ese slug ya está en uso." } };
  console.error("Error en posts:", error.code, error.message);
  return { ok: false, status: 500, error: "No se pudo guardar el post." };
}

function paginacion(pagina: number, tamano: number, total: number) {
  return { pagina, tamano, total, totalPaginas: Math.max(1, Math.ceil(total / tamano)) };
}

// ---------- Admin ----------

export async function listarPostsAdmin(op: { pagina: number; tamano: number; estado?: "borrador" | "publicado" }) {
  const supabase = await createClient();
  const desde = (op.pagina - 1) * op.tamano;
  let q = supabase.from("posts").select(COLUMNAS, { count: "exact" });
  if (op.estado) q = q.eq("published", op.estado === "publicado");
  const { data, error, count } = await q
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range(desde, desde + op.tamano - 1);
  if (error && error.code !== "PGRST103") return traducir(error);
  return { ok: true as const, posts: (data ?? []) as Post[], paginacion: paginacion(op.pagina, op.tamano, count ?? 0) };
}

export async function obtenerPost(id: number) {
  const supabase = await createClient();
  const { data } = await supabase.from("posts").select(COLUMNAS).eq("id", id).maybeSingle();
  if (!data) return { ok: false as const, status: 404, error: "Post no encontrado." };
  return { ok: true as const, post: data as Post };
}

export async function crearPost(entrada: Record<string, unknown>, userId: string) {
  const { errores, fila } = validar(entrada, false);
  const base = (fila.slug as string | undefined) ?? slugify((fila.title as string | undefined) ?? "");
  if (!errores.title && !base) errores.slug = "No se pudo generar un slug: envía uno con letras o números.";
  if (Object.keys(errores).length) return { ok: false as const, status: 422, fieldErrors: errores };

  const publicado = fila.published === true;
  const nuevo = {
    ...fila,
    slug: await slugUnico(base),
    excerpt: (fila.excerpt as string | null | undefined) || resumenDe(fila.content as string),
    published: publicado,
    published_at: publicado ? new Date().toISOString() : null,
    author_id: userId,
  };

  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").insert(nuevo).select(COLUMNAS).single();
  if (error) return traducir(error);
  return { ok: true as const, post: data as Post };
}

export async function actualizarPost(id: number, entrada: Record<string, unknown>) {
  const supabase = await createClient();
  const { data: actual } = await supabase.from("posts").select("id, content, published, published_at").eq("id", id).maybeSingle();
  if (!actual) return { ok: false as const, status: 404, error: "Post no encontrado." };

  const { errores, fila } = validar(entrada, true);
  if (Object.keys(errores).length) return { ok: false as const, status: 422, fieldErrors: errores };
  if (!Object.keys(fila).length) return { ok: false as const, status: 400, error: "No hay cambios para guardar." };

  // El slug solo cambia si se envía: editar el título no rompe la URL ya publicada.
  if (typeof fila.slug === "string") fila.slug = await slugUnico(fila.slug, id);
  if ("excerpt" in fila && !fila.excerpt) fila.excerpt = resumenDe((fila.content as string | undefined) ?? actual.content);
  if ("published" in fila) {
    // Al publicar se guarda la fecha (si ya estaba publicado se conserva); al pasar a borrador se borra.
    fila.published_at = fila.published ? (actual.published ? actual.published_at : new Date().toISOString()) : null;
  }

  const { data, error } = await supabase.from("posts").update(fila).eq("id", id).select(COLUMNAS).maybeSingle();
  if (error) return traducir(error);
  if (!data) return { ok: false as const, status: 404, error: "Post no encontrado." };
  return { ok: true as const, post: data as Post };
}

export async function eliminarPost(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("posts").delete().eq("id", id).select("id").maybeSingle();
  if (error) return traducir(error);
  if (!data) return { ok: false as const, status: 404, error: "Post no encontrado." };
  return { ok: true as const, id };
}

// ---------- Público (solo publicados) ----------
// El filtro "published" es explícito: un admin con sesión vería también los borradores por RLS.

export async function listarPostsPublicos(pagina: number, tamano: number) {
  const supabase = await createClient();
  const desde = (pagina - 1) * tamano;
  const { data, error, count } = await supabase
    .from("posts")
    .select(COLUMNAS_LISTA, { count: "exact" })
    .eq("published", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("id", { ascending: false })
    .range(desde, desde + tamano - 1);
  if (error && error.code !== "PGRST103") console.error("Error listando el blog:", error.message);
  return { posts: (data ?? []) as PostResumen[], paginacion: paginacion(pagina, tamano, count ?? 0) };
}

export async function obtenerPostPublico(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase.from("posts").select(COLUMNAS).eq("slug", slug).eq("published", true).maybeSingle();
  return (data as Post | null) ?? null;
}
