import { NextResponse } from "next/server";
import { cambiarEstadoMensaje, esEstado, verificarAdmin } from "@/lib/contact/admin";

/** PATCH /api/admin/mensajes/:id   body: { "status": "nuevo" | "atendido" }   Solo admin. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const acceso = await verificarAdmin();
  if (!acceso.ok) return NextResponse.json({ ok: false, error: acceso.error }, { status: acceso.status });

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, error: "id inválido." }, { status: 400 });
  }

  let status: unknown;
  try {
    status = ((await request.json()) as { status?: unknown }).status;
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo inválido." }, { status: 400 });
  }
  if (!esEstado(status)) {
    return NextResponse.json({ ok: false, error: "status debe ser 'nuevo' o 'atendido'." }, { status: 400 });
  }

  const resultado = await cambiarEstadoMensaje(id, status);
  if (!resultado.ok) return NextResponse.json({ ok: false, error: resultado.error }, { status: resultado.status });
  return NextResponse.json(resultado);
}
