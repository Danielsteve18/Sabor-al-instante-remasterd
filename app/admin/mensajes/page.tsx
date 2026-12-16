import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { listarMensajes, verificarAdmin, type EstadoMensaje } from "@/lib/contact/admin";
import { MessagesInbox } from "./messages-inbox";

export const metadata: Metadata = {
  title: "Mensajes de contacto | Admin",
  description: "Bandeja de entrada de consultas recibidas desde el sitio.",
};

type SearchParams = Promise<{ estado?: string }>;

export default async function AdminMensajesPage({ searchParams }: { searchParams: SearchParams }) {
  const acceso = await verificarAdmin();
  if (!acceso.ok) redirect(acceso.status === 401 ? "/login?next=/admin/mensajes" : "/");

  const params = await searchParams;
  const estado = params.estado === "nuevo" || params.estado === "atendido" ? (params.estado as EstadoMensaje) : undefined;
  const resultado = await listarMensajes({ pagina: 1, tamano: 50, estado });

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/admin" className="text-sm font-semibold text-primary underline underline-offset-2">← Panel de administración</Link>
      <header className="rounded-xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Operación</p>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Bandeja de mensajes</h1>
          <p className="text-sm text-muted-foreground">Consulta los mensajes enviados desde el formulario de contacto y márcalos como atendidos.</p>
        </div>
      </header>
      {!resultado.ok ? (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">No se pudieron cargar las consultas.</p>
      ) : (
        <MessagesInbox initialMessages={resultado.mensajes} initialFilter={estado ?? "todos"} />
      )}
    </main>
  );
}
