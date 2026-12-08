import { NextResponse } from "next/server";
import { actualizarOferta, eliminarOferta, exigirAdmin } from "@/lib/offers/admin";

type Ctx = { params: Promise<{ id: string }> };

async function leerId(ctx: Ctx) {
  const id = Number((await ctx.params).id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** PATCH /api/admin/ofertas/:id   body parcial: { dish_id?, offer_date?, offer_price?, note?, active? } */
export async function PATCH(request: Request, ctx: Ctx) {
  const acceso = await exigirAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });
  const id = await leerId(ctx);
  if (!id) return NextResponse.json({ ok: false, error: "id inválido." }, { status: 400 });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo inválido." }, { status: 400 });
  }
  const r = await actualizarOferta(id, body ?? {});
  return NextResponse.json(r, { status: r.ok ? 200 : r.status });
}

/** DELETE /api/admin/ofertas/:id */
export async function DELETE(_request: Request, ctx: Ctx) {
  const acceso = await exigirAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });
  const id = await leerId(ctx);
  if (!id) return NextResponse.json({ ok: false, error: "id inválido." }, { status: 400 });
  const r = await eliminarOferta(id);
  return NextResponse.json(r, { status: r.ok ? 200 : r.status });
}
