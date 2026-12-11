import { NextResponse } from "next/server";
import { crearReserva } from "@/lib/reservations/create";
import { leerFormulario, type ReservaCruda } from "@/lib/reservations/validate";

/** Solo acepta texto o número; cualquier otra cosa se trata como vacío. */
function valor(x: unknown): string | number | null {
  return typeof x === "string" || typeof x === "number" ? x : null;
}

/**
 * POST /api/reservas  (JSON o formulario)
 * Campos: fecha (YYYY-MM-DD), hora (HH:MM), personas, y para invitados nombre y telefono.
 * 201 → { ok: true, reserva } · 422 → { ok: false, error, fieldErrors } · 400 → cuerpo inválido
 */
export async function POST(request: Request) {
  let crudo: ReservaCruda;

  try {
    const tipo = request.headers.get("content-type") ?? "";
    if (tipo.includes("application/json")) {
      const body = (await request.json()) as Record<string, unknown>;
      crudo = {
        fecha: valor(body.fecha),
        hora: valor(body.hora),
        personas: valor(body.personas),
        nombre: valor(body.nombre),
        telefono: valor(body.telefono),
      };
    } else {
      crudo = leerFormulario(await request.formData());
    }
  } catch {
    return NextResponse.json({ ok: false, error: "Cuerpo de la petición inválido." }, { status: 400 });
  }

  const resultado = await crearReserva(crudo);

  if (!resultado.ok) {
    return NextResponse.json(resultado, { status: 422 });
  }
  return NextResponse.json(resultado, { status: 201 });
}
