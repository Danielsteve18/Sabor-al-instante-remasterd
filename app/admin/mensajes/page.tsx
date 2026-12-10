import type { Metadata } from "next";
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
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Panel de administración</p>
        <h1 className="text-2xl font-bold text-foreground">Bandeja de mensajes</h1>
        <p className="text-sm text-muted-foreground">Consulta los mensajes enviados desde el formulario de contacto y márcalos como atendidos.</p>
      </header>
      {!resultado.ok ? (
        <p role="alert" className="rounded-md border border-destructive p-3 text-sm text-destructive">No se pudieron cargar las consultas.</p>
      ) : (
        <MessagesInbox initialMessages={resultado.mensajes} initialFilter={estado ?? "todos"} />
      )}
    </main>
  );
}
