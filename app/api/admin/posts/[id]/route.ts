import { NextResponse } from "next/server";
import { actualizarPost, eliminarPost, exigirAdmin, obtenerPost } from "@/lib/blog/posts";

type Ctx = { params: Promise<{ id: string }> };

async function preparar(ctx: Ctx) {
  const acceso = await exigirAdmin();
  if (!acceso.ok) return { respuesta: NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status }) };
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return { respuesta: NextResponse.json({ ok: false, error: "id inválido." }, { status: 400 }) };
  }
  return { id };
}

export async function GET(_req: Request, ctx: Ctx) {
  const p = await preparar(ctx);
  if (p.respuesta) return p.respuesta;
  const r = await obtenerPost(p.id);
  return NextResponse.json(r, { status: r.ok ? 200 : r.status });
}

/** PATCH /api/admin/posts/:id   body parcial (para publicar: { "published": true }) */
export async function PATCH(request: Request, ctx: Ctx) {
  const p = await preparar(ctx);
  if (p.respuesta) return p.respuesta;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo inválido." }, { status: 400 });
  }
  const r = await actualizarPost(p.id, body ?? {});
  return NextResponse.json(r, { status: r.ok ? 200 : r.status });
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const p = await preparar(ctx);
  if (p.respuesta) return p.respuesta;
  const r = await eliminarPost(p.id);
  return NextResponse.json(r, { status: r.ok ? 200 : r.status });
}
