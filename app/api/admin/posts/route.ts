import { NextResponse, type NextRequest } from "next/server";
import { crearPost, exigirAdmin, listarPostsAdmin } from "@/lib/blog/posts";

/** GET /api/admin/posts?pagina=1&tamano=10&estado=borrador|publicado   (solo admin, incluye borradores) */
export async function GET(request: NextRequest) {
  const acceso = await exigirAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });

  const p = request.nextUrl.searchParams;
  const pagina = Math.max(1, Number.parseInt(p.get("pagina") ?? "1", 10) || 1);
  const tamano = Math.min(50, Math.max(1, Number.parseInt(p.get("tamano") ?? "10", 10) || 10));
  const estado = p.get("estado");
  if (estado && estado !== "borrador" && estado !== "publicado") {
    return NextResponse.json({ ok: false, error: "estado debe ser 'borrador' o 'publicado'." }, { status: 400 });
  }

  const r = await listarPostsAdmin({ pagina, tamano, estado: (estado as "borrador" | "publicado" | null) ?? undefined });
  return NextResponse.json(r, { status: r.ok ? 200 : r.status });
}

/** POST /api/admin/posts   body: { title, content, excerpt?, slug?, cover_image_url?, published? } */
export async function POST(request: Request) {
  const acceso = await exigirAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo inválido." }, { status: 400 });
  }
  const r = await crearPost(body ?? {}, acceso.userId);
  return NextResponse.json(r, { status: r.ok ? 201 : r.status });
}

