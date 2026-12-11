import { createClient } from "@/lib/supabase/server";
import type { Testimonial } from "@/types/database";

export type PublicTestimonial = Pick<
  Testimonial,
  "id" | "author_name" | "content" | "rating" | "sort_order"
>;

/**
 * Testimonios publicados (`approved = true`) en el orden que fijó el admin
 * (SAB-42). Funciona sin sesión (rol anon).
 * La política RLS también deja ver los propios y todos al admin, así que
 * `approved = true` se filtra aquí para mostrar solo los publicados.
 */
export async function getPublishedTestimonials(limit?: number): Promise<PublicTestimonial[]> {
  const supabase = await createClient();
  let consulta = supabase
    .from("testimonials")
    .select("id, author_name, content, rating, sort_order")
    .eq("approved", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (limit) consulta = consulta.limit(limit);

  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron leer los testimonios: ${error.message}`);
  return (data ?? []) as PublicTestimonial[];
}

/**
 * Lo que usa la home (SAB-40). Ahora respeta el orden del admin en vez de
 * mostrar los más recientes primero.
 */
export function getApprovedTestimonials(limit = 6): Promise<PublicTestimonial[]> {
  return getPublishedTestimonials(limit);
}
