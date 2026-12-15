import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UsuarioFila, type UsuarioAdmin } from "@/components/admin/UsuarioFila";
import { ETIQUETA_ROL, ROLES, esRol } from "@/lib/admin/usuarios";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getSessionUser, requireAdmin } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Usuarios · Admin · Sabor al Instante" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const LIMITE = 500;
const unico = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default function UsuariosAdminPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="text-sm font-semibold text-primary underline underline-offset-2">
        ← Panel de administración
      </Link>
      <header className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Sistema</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Usuarios y roles</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Decide quién entra al panel. <strong className="text-foreground">Cliente</strong>: solo reserva.{" "}
            <strong className="text-foreground">Staff</strong>: apoyo del restaurante.{" "}
            <strong className="text-foreground">Administrador</strong>: acceso completo.
          </p>
        </div>
      </header>
      <Suspense fallback={<p className="text-muted-foreground">Cargando usuarios…</p>}>
        <Contenido searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function correosPorId(): Promise<Map<string, string>> {
  const correos = new Map<string, string>();
  try {
    const admin = createAdminClient();
    for (let page = 1; page <= 10; page++) {
      const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;
      for (const u of data.users) if (u.email) correos.set(u.id, u.email);
      if (data.users.length < 1000) break;
    }
  } catch (e) {
    console.warn("usuarios: no se pudieron leer los correos:", e instanceof Error ? e.message : e);
  }
  return correos;
}

const fechaCorta = new Intl.DateTimeFormat("es-CO", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Bogota",
});

async function Contenido({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin("/admin/usuarios");

  const params = await searchParams;
  const q = (unico(params.q) ?? "").trim().slice(0, 80);
  const rolParam = unico(params.rol);
  const rol = esRol(rolParam) ? rolParam : undefined;

  const supabase = await createClient();
  const [{ data, error }, correos, yo] = await Promise.all([
    supabase
      .from("profiles")
      .select("id, full_name, phone, role, created_at")
      .order("created_at", { ascending: false })
      .limit(LIMITE),
    correosPorId(),
    getSessionUser(),
  ]);
  if (error) throw new Error(`No se pudieron leer los usuarios: ${error.message}`);

  const todos: UsuarioAdmin[] = (data ?? []).map((p) => ({
    ...p,
    role: esRol(p.role) ? p.role : "cliente",
    email: correos.get(p.id) ?? null,
  }));

  const conteo = Object.fromEntries(ROLES.map((r) => [r, 0])) as Record<(typeof ROLES)[number], number>;
  for (const u of todos) conteo[u.role]++;

  const texto = q.toLocaleLowerCase("es");
  const lista = todos.filter(
    (u) =>
      (!rol || u.role === rol) &&
      (!texto ||
        (u.full_name ?? "").toLocaleLowerCase("es").includes(texto) ||
        (u.email ?? "").toLocaleLowerCase("es").includes(texto)),
  );

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {ROLES.map((r) => (
          <span key={r} className="rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">
            {conteo[r]} {ETIQUETA_ROL[r].toLowerCase()}
          </span>
        ))}
      </div>

      <form
        method="get"
        className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-4 text-card-foreground"
      >
        <div className="flex min-w-[200px] flex-1 flex-col gap-1">
          <label htmlFor="filtro-q" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Buscar</label>
          <input
            id="filtro-q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Nombre o correo"
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="filtro-rol" className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Rol</label>
          <select
            id="filtro-rol"
            name="rol"
            defaultValue={rol ?? ""}
            className="rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground"
          >
            <option value="">Todos</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{ETIQUETA_ROL[r]}</option>
            ))}
          </select>
        </div>
        <div className="flex gap-2 self-end">
          <button type="submit" className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90">
            Filtrar
          </button>
          {(q || rol) && (
            <Link href="/admin/usuarios" className="rounded-lg border border-input px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted">
              Limpiar
            </Link>
          )}
        </div>
      </form>

      {lista.length === 0 ? (
        <EmptyState
          tone="light"
          title={todos.length === 0 ? "Todavía no hay usuarios" : "Sin resultados"}
        >
          {todos.length === 0
            ? "Cuando alguien se registre, aparecerá aquí."
            : "Ningún usuario coincide con el filtro."}
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-3">
          {lista.map((u) => (
            <UsuarioFila
              key={u.id}
              usuario={u}
              esYo={u.id === yo?.id}
              alta={fechaCorta.format(new Date(u.created_at))}
            />
          ))}
        </ul>
      )}
    </>
  );
}
