import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CategoriaCrearForm } from "@/components/admin/CategoriaCrearForm";
import { CategoriaFila, type CategoriaAdmin } from "@/components/admin/CategoriaFila";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/EmptyState";

export const metadata: Metadata = { title: "Categorías · Admin · Sabor al Instante" };

export default function CategoriasAdminPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <Link href="/admin" className="text-sm font-semibold text-primary underline">
          ← Panel de administración
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Categorías del menú</h1>
        <p className="text-muted-foreground">
          Crea, ordena, oculta o elimina las categorías. Los cambios se ven de inmediato en el menú público.
        </p>
      </header>

      <section aria-labelledby="titulo-nueva" className="flex flex-col gap-3">
        <h2 id="titulo-nueva" className="text-lg font-semibold text-foreground">
          Nueva categoría
        </h2>
        <CategoriaCrearForm />
      </section>

      <section aria-labelledby="titulo-lista" className="flex flex-col gap-3">
        <h2 id="titulo-lista" className="text-lg font-semibold text-foreground">
          Categorías existentes
        </h2>
        <Suspense fallback={<p className="text-muted-foreground">Cargando categorías…</p>}>
          <ListaCategorias />
        </Suspense>
      </section>
    </main>
  );
}

async function ListaCategorias() {
  const supabase = await createClient();
  const [categorias, platos] = await Promise.all([
    supabase
      .from("categories")
      .select("id, name, slug, sort_order, active")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true }),
    supabase.from("dishes").select("category_id"),
  ]);

  if (categorias.error) {
    throw new Error(`No se pudieron leer las categorías: ${categorias.error.message}`);
  }
  if (platos.error) {
    throw new Error(`No se pudieron contar los platos: ${platos.error.message}`);
  }

  const conteo = new Map<number, number>();
  for (const p of platos.data ?? []) {
    conteo.set(p.category_id, (conteo.get(p.category_id) ?? 0) + 1);
  }

  const lista = (categorias.data ?? []) as CategoriaAdmin[];
  if (lista.length === 0) {
    return (
      <EmptyState tone="light" title="Todavía no hay categorías">
        Crea la primera con el formulario de arriba.
      </EmptyState>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {lista.map((c) => (
        <CategoriaFila key={c.id} categoria={c} platos={conteo.get(c.id) ?? 0} />
      ))}
    </ul>
  );
}
