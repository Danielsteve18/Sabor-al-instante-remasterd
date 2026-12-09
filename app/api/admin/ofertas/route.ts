import { NextResponse, type NextRequest } from "next/server";
import { crearOferta, exigirAdmin, listarOfertas } from "@/lib/offers/admin";

/** GET /api/admin/ofertas?desde=AAAA-MM-DD&hasta=AAAA-MM-DD&dish_id=N   (solo admin) */
export async function GET(request: NextRequest) {
  const acceso = await exigirAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });

  const p = request.nextUrl.searchParams;
  const dishId = Number(p.get("dish_id"));
  const r = await listarOfertas({
    desde: p.get("desde") ?? undefined,
    hasta: p.get("hasta") ?? undefined,
    dishId: Number.isInteger(dishId) && dishId > 0 ? dishId : undefined,
  });
  return NextResponse.json(r, { status: r.ok ? 200 : r.status });
}

/** POST /api/admin/ofertas   body: { dish_id, offer_date, offer_price, note?, active? }   (solo admin) */
export async function POST(request: Request) {
  const acceso = await exigirAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo inválido." }, { status: 400 });
  }
  const r = await crearOferta(body ?? {});
  return NextResponse.json(r, { status: r.ok ? 201 : r.status });
}
