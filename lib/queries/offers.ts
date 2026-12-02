import { createClient } from "@/lib/supabase/server";
import type { CatalogOffer, CatalogOfferDish } from "@/types/database";

/** El restaurante está en Colombia: "hoy" se calcula en esa zona, no en la del servidor (UTC en Vercel). */
const TIME_ZONE = "America/Bogota";

/** Fecha de hoy como `YYYY-MM-DD` en la zona del restaurante. */
export function todayInRestaurantTimeZone(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

type OfferRow = {
  id: number;
  offer_price: number | null;
  note: string | null;
  dishes:
    | (CatalogOfferDish & {
        available: boolean;
        categories: { name: string; slug: string; active: boolean } | null;
      })
    | null;
};

/**
 * Ofertas activas de hoy, con su plato y categoría. Funciona sin sesión (rol anon).
 * La RLS de `dishes` es pública para todas las filas, así que `available` se filtra aquí.
 * Se descartan las ofertas sin precio o con un precio que no es menor al del plato.
 */
export async function getTodayOffers(): Promise<CatalogOffer[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("daily_offers")
    .select(
      "id, offer_price, note, dishes!inner(id, category_id, name, description, price, image_url, available, categories(name, slug, active))",
    )
    .eq("active", true)
    .eq("offer_date", todayInRestaurantTimeZone())
    .not("offer_price", "is", null)
    .eq("dishes.available", true)
    .order("id", { ascending: true });

  if (error) throw new Error(`No se pudieron leer las ofertas: ${error.message}`);

  const offers: CatalogOffer[] = [];
  for (const row of (data ?? []) as unknown as OfferRow[]) {
    const dish = row.dishes;
    if (!dish || row.offer_price == null) continue;
    if (dish.categories && !dish.categories.active) continue;
    if (row.offer_price >= dish.price) continue;

    offers.push({
      id: row.id,
      offer_price: row.offer_price,
      note: row.note,
      dish: {
        id: dish.id,
        category_id: dish.category_id,
        name: dish.name,
        description: dish.description,
        price: dish.price,
        image_url: dish.image_url,
        categories: dish.categories
          ? { name: dish.categories.name, slug: dish.categories.slug }
          : null,
      },
    });
  }
  return offers;
}

/** Etiqueta legible de hoy, por ejemplo "martes, 1 de diciembre". */
export function formatTodayLabel(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(now);
}
