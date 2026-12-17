import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { LogoutButton } from "@/components/forms/logout-button";
import { createClient, requireStaff } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Administración · Sabor al Instante",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  // Sin sesión → /login. Con sesión pero sin rol staff o admin → inicio.
  const profile = await requireStaff("/admin");

  // Conteos para badges del nav — fallo silencioso, no bloquea el render.
  let reservasPendientes = 0;
  let mensajesNuevos = 0;
  try {
    const supabase = await createClient();
    const [{ count: rPend }, { count: mNuevos }] = await Promise.all([
      supabase
        .from("reservations")
        .select("id", { count: "exact", head: true })
        .eq("status", "pendiente"),
      supabase
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .neq("status", "atendido"),
    ]);
    reservasPendientes = rPend ?? 0;
    mensajesNuevos = mNuevos ?? 0;
  } catch {
    // badges opcionales — si falla no bloqueamos
  }

  return (
    <AdminShell
      userName={profile.full_name || (profile.role === "admin" ? "Administrador" : "Staff")}
      role={profile.role}
      badges={{ reservasPendientes, mensajesNuevos }}
      logout={
        <LogoutButton className="w-full rounded-md border border-sidebar-border px-3 py-2 text-sm font-semibold text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring" />
      }
    >
      {children}
    </AdminShell>
  );
}
