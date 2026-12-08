import { NextResponse, type NextRequest } from "next/server";
import { esEstado, listarMensajes, verificarAdmin } from "@/lib/contact/admin";

/**
 * GET /api/admin/mensajes?pagina=1&tamano=10&estado=nuevo|atendido
 * Solo admin. Ordenado por fecha descendente.
 */
export async function GET(request: NextRequest) {
  const acceso = await verificarAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });

  const params = request.nextUrl.searchParams;
  const pagina = Math.max(1, Number.parseInt(params.get("pagina") ?? "1", 10) || 1);
  const tamano = Math.min(50, Math.max(1, Number.parseInt(params.get("tamano") ?? "10", 10) || 10));
  const estadoParam = params.get("estado");

  if (estadoParam && !esEstado(estadoParam)) {
    return NextResponse.json({ ok: false, error: "estado debe ser 'nuevo' o 'atendido'." }, { status: 400 });
  }

  const resultado = await listarMensajes({ pagina, tamano, estado: estadoParam ? (estadoParam as "nuevo" | "atendido") : undefined });
  if (!resultado.ok) return NextResponse.json({ ok: false, error: "No se pudieron cargar los mensajes." }, { status: 500 });
  return NextResponse.json(resultado);
}
