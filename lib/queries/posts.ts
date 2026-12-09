import { createClient } from "@/lib/supabase/server";
import type { Post } from "@/types/database";

export type PublicPost = Pick<
  Post,
  "id" | "title" | "slug" | "excerpt" | "cover_image_url" | "published_at"
>;

/** Últimas publicaciones del blog (solo publicadas). Funciona sin sesión (rol anon). */
export async function getLatestPosts(limit = 3): Promise<PublicPost[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("posts")
    .select("id, title, slug, excerpt, cover_image_url, published_at")
    .eq("published", true)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (error) throw new Error(`No se pudieron leer las publicaciones: ${error.message}`);
  return (data ?? []) as PublicPost[];
}
