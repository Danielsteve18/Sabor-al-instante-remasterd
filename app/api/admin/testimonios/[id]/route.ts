import { NextResponse } from "next/server";
import { adminApi } from "@/lib/admin/api";
import { validarTestimonio } from "@/lib/validation/testimonios";

const COLUMNAS = "id, user_id, author_name, content, rating, approved, sort_order, created_at";

type Contexto = { params: Promise<{ id: string }> };

function leerId(valor: string): number | null {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const noEncontrado = () =>
  NextResponse.json({ error: "No existe ese testimonio." }, { status: 404 });
const idInvalido = () => NextResponse.json({ error: "El id no es válido." }, { status: 400 });

/** GET /api/admin/testimonios/:id */
export async function GET(_request: Request, { params }: Contexto) {
  const guard = await adminApi();
  if (!guard.ok) return guard.response;

  const id = leerId((await params).id);
  if (id === null) return idInvalido();

  const { data, error } = await guard.supabase
    .from("testimonials")
    .select(COLUMNAS)
    .eq("id", id)
    .maybeSingle();
  if (error) {
    console.error("GET /api/admin/testimonios/[id]:", error.message);
    return NextResponse.json({ error: "No se pudo leer el testimonio." }, { status: 500 });
  }
  if (!data) return noEncontrado();
  return NextResponse.json({ data });
}

/**
 * PATCH /api/admin/testimonios/:id
 * Cuerpo parcial: cualquiera de { author_name, content, rating, approved, sort_order }.
 * Publicar = { "approved": true } · Ocultar = { "approved": false }.
 */
export async function PATCH(request: Request, { params }: Contexto) {
  const guard = await adminApi();
  if (!guard.ok) return guard.response;

  const id = leerId((await params).id);
  if (id === null) return idInvalido();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "El cuerpo no es JSON válido." }, { status: 400 });
  }

  const resultado = validarTestimonio(body, { parcial: true });
  if (!resultado.ok) return NextResponse.json({ errors: resultado.errors }, { status: 422 });

  const { data, error } = await guard.supabase
    .from("testimonials")
    .update(resultado.value)
    .eq("id", id)
    .select(COLUMNAS)
    .maybeSingle();
  if (error) {
    console.error("PATCH /api/admin/testimonios/[id]:", error.message);
    return NextResponse.json({ error: "No se pudo actualizar el testimonio." }, { status: 500 });
  }
  if (!data) return noEncontrado();
  return NextResponse.json({ data });
}

/** DELETE /api/admin/testimonios/:id */
export async function DELETE(_request: Request, { params }: Contexto) {
  const guard = await adminApi();
  if (!guard.ok) return guard.response;

  const id = leerId((await params).id);
  if (id === null) return idInvalido();

  const { data, error } = await guard.supabase
    .from("testimonials")
    .delete()
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("DELETE /api/admin/testimonios/[id]:", error.message);
    return NextResponse.json({ error: "No se pudo eliminar el testimonio." }, { status: 500 });
  }
  if (!data || data.length === 0) return noEncontrado();
  return new Response(null, { status: 204 });
}
