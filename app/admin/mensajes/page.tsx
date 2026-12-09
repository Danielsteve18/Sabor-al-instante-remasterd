import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { MessagesInbox, type ContactMessage } from "./messages-inbox";

export const metadata: Metadata = {
  title: "Mensajes de contacto | Admin",
  description: "Bandeja de entrada de consultas recibidas desde el sitio.",
};

export default async function AdminMensajesPage() {
  const supabase = await createClient();

  // 1. Verificar sesión activa
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 2. Verificar rol admin (ajusta según cómo guarden el rol: tabla profiles/users o app_metadata)
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/");
  }

  // 3. Consultar mensajes ordenados del más reciente al más antiguo
  const { data: messages, error } = await supabase
    .from("contact_messages")
    .select("id, name, email, phone, message, status, created_at")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[var(--dark-color-divider)] px-[15px] py-10 text-[var(--color-light)]">
      <div className="mx-auto max-w-[1200px]">
        <header className="mb-8 border-b border-[var(--color-divider)] pb-6">
          <span className="text-xs font-extrabold uppercase tracking-[1px] text-[var(--color-primary)]">
            Panel de Administración
          </span>
          <h1 className="mt-1 text-2xl font-extrabold uppercase tracking-[-0.5px] md:text-4xl">
            Bandeja de mensajes
          </h1>
          <p className="mt-2 text-sm text-[var(--text-color)]">
            Consulta los mensajes enviados desde el formulario de contacto y
            márcalos como atendidos.
          </p>
        </header>

        {error ? (
          <div
            role="alert"
            className="rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300"
          >
            No se pudieron cargar las consultas: {error.message}
          </div>
        ) : (
          <MessagesInbox initialMessages={(messages as ContactMessage[]) ?? []} />
        )}
      </div>
    </main>
  );
}