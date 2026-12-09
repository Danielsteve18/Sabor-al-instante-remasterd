// Tipos de la base de datos (supabase/migrations/0001_init.sql, 0003_roles.sql y 0007_reservas.sql).
// Regenerables con: supabase gen types typescript --project-id <id>

export type Role = "cliente" | "staff" | "admin";
export type ReservationStatus = "pendiente" | "confirmada" | "cancelada";

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: Role;
  created_at: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  active: boolean;
};

export type Dish = {
  id: number;
  category_id: number;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
  available: boolean;
  created_at: string;
};

export type DailyOffer = {
  id: number;
  dish_id: number;
  offer_date: string;
  offer_price: number | null;
  note: string | null;
  active: boolean;
  created_at: string;
};

export type Reservation = {
  id: number;
  user_id: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  reserved_date: string;
  reserved_time: string;
  people: number;
  status: ReservationStatus;
  created_at: string;
};

export type ContactMessage = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  read: boolean;
  created_at: string;
};

export type Testimonial = {
  id: number;
  user_id: string | null;
  author_name: string;
  content: string;
  rating: number;
  /** true = publicado, false = oculto. */
  approved: boolean;
  /** Orden de aparición en el sitio (menor primero). Migración 0010. */
  sort_order: number;
  created_at: string;
};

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

export type ScheduleDay = {
  id: number;
  day_of_week: number; // 0 = domingo
  open_time: string | null;
  close_time: string | null;
  closed: boolean;
};

export type ReservationSlotUsage = {
  reserved_date: string;
  reserved_time: string;
  reservations_count: number;
  people_total: number;
};

// ---- Reservas (supabase/migrations/0007_reservas.sql) ----
export type ReservationSettings = {
  id: true;
  max_people_per_slot: number;
  slot_minutes: number;
  last_slot_before_close_minutes: number;
  max_days_ahead: number;
  timezone: string;
  updated_at: string;
};

/** Fila de reservation_availability(p_date). */
export type ReservationAvailability = {
  slot_time: string;
  people_booked: number;
  capacity: number;
  remaining: number;
};

// ---- Respuestas del catálogo público (lib/queries/catalog.ts) ----
export type CatalogCategory = Pick<Category, "id" | "name" | "slug" | "sort_order">;

export type CatalogDish = Pick<
  Dish,
  "id" | "category_id" | "name" | "description" | "price" | "image_url"
>;

export type CatalogCategoryWithDishes = CatalogCategory & { dishes: CatalogDish[] };

// ---- Ofertas diarias públicas (lib/queries/offers.ts) ----
export type CatalogOfferDish = CatalogDish & {
  categories: { name: string; slug: string } | null;
};

export type CatalogOffer = {
  id: number;
  offer_price: number;
  note: string | null;
  dish: CatalogOfferDish;
};