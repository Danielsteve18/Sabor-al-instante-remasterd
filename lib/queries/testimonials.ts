import { createClient } from "@/lib/supabase/server";
import type { Testimonial } from "@/types/database";

export type PublicTestimonial = Pick<Testimonial, "id" | "author_name" | "content" | "rating">;

/**
 * Testimonios aprobados, los más recientes primero. Funciona sin sesión (rol anon).
 * La política RLS también deja ver los propios y todos al admin, así que
 * `approved = true` se filtra aquí para que la home solo muestre los aprobados.
 */
export async function getApprovedTestimonials(limit = 6): Promise<PublicTestimonial[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, author_name, content, rating")
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(`No se pudieron leer los testimonios: ${error.message}`);
  return (data ?? []) as PublicTestimonial[];
}
