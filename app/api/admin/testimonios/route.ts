import { NextResponse } from "next/server";
import { adminApi } from "@/lib/admin/api";
import { validarTestimonio } from "@/lib/validation/testimonios";

const COLUMNAS = "id, user_id, author_name, content, rating, approved, sort_order, created_at";

/**
 * GET /api/admin/testimonios[?estado=publicado|oculto]
 * Lista todos los testimonios (publicados y ocultos) en el orden configurado.
 */
export async function GET(request: Request) {
  const guard = await adminApi();
  if (!guard.ok) return guard.response;

  const estado = new URL(request.url).searchParams.get("estado");
  if (estado !== null && estado !== "publicado" && estado !== "oculto") {
    return NextResponse.json({ error: "estado debe ser publicado u oculto." }, { status: 400 });
  }

  let consulta = guard.supabase
    .from("testimonials")
    .select(COLUMNAS)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (estado === "publicado") consulta = consulta.eq("approved", true);
  if (estado === "oculto") consulta = consulta.eq("approved", false);

  const { data, error } = await consulta;
  if (error) {
    console.error("GET /api/admin/testimonios:", error.message);
    return NextResponse.json({ error: "No se pudieron leer los testimonios." }, { status: 500 });
  }
  return NextResponse.json({ data });
}

/**
 * POST /api/admin/testimonios
 * Cuerpo: { author_name, content, rating?, approved?, sort_order? }
 * Si no se envía `sort_order`, queda al final de la lista.
 */
export async function POST(request: Request) {
  const guard = await adminApi();
  if (!guard.ok) return guard.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo no es JSON válido." }, { status: 400 });
  }

  const resultado = validarTestimonio(body, { parcial: false });
  if (!resultado.ok) return NextResponse.json({ errors: resultado.errors }, { status: 422 });

  const nuevo = { ...resultado.value };
  if (nuevo.sort_order === undefined) {
    const { data: ultimo } = await guard.supabase
      .from("testimonials")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    nuevo.sort_order = (ultimo?.sort_order ?? 0) + 1;
  }

  const { data, error } = await guard.supabase
    .from("testimonials")
    .insert(nuevo)
    .select(COLUMNAS)
    .single();
  if (error) {
    console.error("POST /api/admin/testimonios:", error.message);
    return NextResponse.json({ error: "No se pudo crear el testimonio." }, { status: 500 });
  }
  return NextResponse.json({ data }, { status: 201 });
}
