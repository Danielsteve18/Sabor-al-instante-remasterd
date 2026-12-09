import { NextResponse } from "next/server";
import { getCurrentRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

/**
 * Guard para route handlers del panel (`app/api/admin/*`).
 * A diferencia de `requireAdmin`, no redirige: responde JSON con 401 (sin sesión)
 * o 403 (con sesión pero sin rol admin). La base de datos vuelve a exigir
 * `is_admin()` por RLS, así que esta comprobación es la primera barrera, no la única.
 */
export async function adminApi() {
  const role = await getCurrentRole();

  if (!role) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Debes iniciar sesión." }, { status: 401 }),
    };
  }
  if (role !== "admin") {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Solo un administrador puede hacer esto." }, { status: 403 }),
    };
  }

  return { ok: true as const, supabase: await createClient() };
}
