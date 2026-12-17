import "server-only";
import { createClient, getProfile, getSessionUser } from "@/lib/supabase/server";
import { todayInRestaurantTimeZone as hoyBogota } from "@/lib/queries/offers";

export const MAX_DIAS_ADELANTE = 60;
const MAX_NOTA = 200;
const COLUMNAS = "id, dish_id, offer_date, offer_price, note, active, created_at";

type Campo = "dish_id" | "offer_date" | "offer_price" | "note" | "active";
export type Errores = Partial<Record<Campo, string>>;
type Respuesta<T> = { ok: true; data: T } | { ok: false; status: number; error?: string; fieldErrors?: Errores };

/** 401 sin sesión, 403 si no es staff ni admin. RLS (daily_offers_admin) lo vuelve a exigir. */
export async function exigirAdmin(): Promise<{ ok: true } | { ok: false; status: 401 | 403; error: string }> {
  const user = await getSessionUser();
  if (!user) return { ok: false, status: 401, error: "Inicia sesión como administrador." };
  const perfil = await getProfile();
  if (perfil?.role !== "admin" && perfil?.role !== "staff") return { ok: false, status: 403, error: "Solo el personal del restaurante puede gestionar ofertas." };
  return { ok: true };
}

function sumarDias(fecha: string, dias: number): string {
  const d = new Date(`${fecha}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function esFechaReal(fecha: unknown): fecha is string {
  if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const d = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === fecha;
}

/**
 * Valida los campos presentes en `entrada`. Con `parcial` (PATCH) solo valida lo que viene.
 * Vigencia: la fecha debe ser de hoy en adelante y máximo MAX_DIAS_ADELANTE días.
 * Precio: mayor que 0 y menor que el precio normal del plato.
 */
async function validar(entrada: Record<string, unknown>, parcial: boolean, actual?: { dish_id: number; offer_price: number | null }) {
  const errores: Errores = {};
  const fila: Record<string, unknown> = {};
  const viene = (c: Campo) => entrada[c] !== undefined;

  if (!parcial || viene("dish_id")) {
    const id = Number(entrada.dish_id);
    if (!Number.isInteger(id) || id <= 0) errores.dish_id = "Elige un plato válido.";
    else fila.dish_id = id;
  }

  if (!parcial || viene("offer_date")) {
    const hoy = hoyBogota();
    const limite = sumarDias(hoy, MAX_DIAS_ADELANTE);
    if (!esFechaReal(entrada.offer_date)) errores.offer_date = "Fecha inválida (formato AAAA-MM-DD).";
    else if (entrada.offer_date < hoy) errores.offer_date = "No se pueden programar ofertas en fechas pasadas.";
    else if (entrada.offer_date > limite) errores.offer_date = `Solo se programan ofertas hasta ${MAX_DIAS_ADELANTE} días adelante (${limite}).`;
    else fila.offer_date = entrada.offer_date;
  }

  if (!parcial || viene("offer_price")) {
    const precio = Number(entrada.offer_price);
    if (!Number.isFinite(precio) || precio <= 0) errores.offer_price = "El precio de oferta debe ser mayor que 0.";
    else fila.offer_price = Math.round(precio * 100) / 100;
  }

  if (viene("note")) {
    const nota = typeof entrada.note === "string" ? entrada.note.trim() : "";
    if (nota.length > MAX_NOTA) errores.note = `La nota no puede pasar de ${MAX_NOTA} caracteres.`;
    else fila.note = nota || null;
  }

  if (viene("active")) {
    if (typeof entrada.active !== "boolean") errores.active = "active debe ser true o false.";
    else fila.active = entrada.active;
  }

  // El plato debe existir y la oferta debe ser más barata que su precio normal.
  const dishId = (fila.dish_id as number | undefined) ?? actual?.dish_id;
  const precio = (fila.offer_price as number | undefined) ?? actual?.offer_price ?? null;
  if (!errores.dish_id && dishId && (fila.dish_id !== undefined || fila.offer_price !== undefined)) {
    const supabase = await createClient();
    const { data: plato } = await supabase.from("dishes").select("id, price").eq("id", dishId).maybeSingle();
    if (!plato) errores.dish_id = "Ese plato no existe.";
    else if (precio !== null && !errores.offer_price && precio >= Number(plato.price)) {
      errores.offer_price = `Debe ser menor que el precio normal del plato (${plato.price}).`;
    }
  }

  return { errores, fila };
}

function traducirError(error: { code?: string; message: string }): Respuesta<never> {
  if (error.code === "23505") {
    return { ok: false, status: 409, fieldErrors: { offer_date: "Ese plato ya tiene una oferta ese día." } };
  }
  if (error.code === "23503") return { ok: false, status: 422, fieldErrors: { dish_id: "Ese plato no existe." } };
  console.error("Error en ofertas:", error.code, error.message);
  return { ok: false, status: 500, error: "No se pudo guardar la oferta." };
}

export async function listarOfertas(filtros: { desde?: string; hasta?: string; dishId?: number }) {
  const supabase = await createClient();
  let q = supabase.from("daily_offers").select(`${COLUMNAS}, dish:dishes(id, name, price)`);
  if (filtros.desde && esFechaReal(filtros.desde)) q = q.gte("offer_date", filtros.desde);
  if (filtros.hasta && esFechaReal(filtros.hasta)) q = q.lte("offer_date", filtros.hasta);
  if (filtros.dishId) q = q.eq("dish_id", filtros.dishId);
  const { data, error } = await q.order("offer_date", { ascending: false }).order("id", { ascending: false });
  if (error) return traducirError(error);
  return { ok: true as const, data: data ?? [] };
}

export async function crearOferta(entrada: Record<string, unknown>) {
  const { errores, fila } = await validar(entrada, false);
  if (Object.keys(errores).length) return { ok: false as const, status: 422, fieldErrors: errores };
  const supabase = await createClient();
  const { data, error } = await supabase.from("daily_offers").insert({ active: true, ...fila }).select(COLUMNAS).single();
  if (error) return traducirError(error);
  return { ok: true as const, data };
}

export async function actualizarOferta(id: number, entrada: Record<string, unknown>) {
  const supabase = await createClient();
  const { data: actual } = await supabase.from("daily_offers").select("dish_id, offer_price").eq("id", id).maybeSingle();
  if (!actual) return { ok: false as const, status: 404, error: "Oferta no encontrada." };

  const { errores, fila } = await validar(entrada, true, actual as { dish_id: number; offer_price: number | null });
  if (Object.keys(errores).length) return { ok: false as const, status: 422, fieldErrors: errores };
  if (!Object.keys(fila).length) return { ok: false as const, status: 400, error: "No hay cambios para guardar." };

  const { data, error } = await supabase.from("daily_offers").update(fila).eq("id", id).select(COLUMNAS).maybeSingle();
  if (error) return traducirError(error);
  if (!data) return { ok: false as const, status: 404, error: "Oferta no encontrada." };
  return { ok: true as const, data };
}

export async function eliminarOferta(id: number) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("daily_offers").delete().eq("id", id).select("id").maybeSingle();
  if (error) return traducirError(error);
  if (!data) return { ok: false as const, status: 404, error: "Oferta no encontrada." };
  return { ok: true as const, data };
}
