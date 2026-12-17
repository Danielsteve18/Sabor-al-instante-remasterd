import { NextResponse } from "next/server";
import { guardarMensajeContacto, type ContactoCrudo } from "@/lib/contact/messages";

/**
 * POST /api/contacto  (JSON o formulario)
 * Campos: nombre, correo, mensaje (+ sitio_web y tiempo_llenado, anti-spam).
 * 201 → { ok: true, mensaje } · 422 → { ok: false, error?, fieldErrors } · 400 → cuerpo inválido
 */
export async function POST(request: Request) {
  let crudo: ContactoCrudo;
  try {
    const tipo = request.headers.get("content-type") ?? "";
    crudo = tipo.includes("application/json")
      ? ((await request.json()) as ContactoCrudo)
      : (Object.fromEntries(await request.formData()) as ContactoCrudo);
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo de la petición inválido.", fieldErrors: {} }, { status: 400 });
  }

  const resultado = await guardarMensajeContacto(crudo ?? {});
  return NextResponse.json(resultado, { status: resultado.ok ? 201 : 422 });
}
