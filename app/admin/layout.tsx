import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/admin-shell";
import { LogoutButton } from "@/components/forms/logout-button";
import { requireAdmin } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Administración · Sabor al Instante",
  robots: { index: false, follow: false },
};


export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Sin sesión → /login. Con sesión pero sin rol admin → inicio.
  const profile = await requireAdmin("/admin");

  return (
    <AdminShell
      userName={profile.full_name || "Administrador"}
      logout={
        <LogoutButton className="w-full rounded-md border border-sidebar-border px-3 py-2 text-sm font-semibold text-sidebar-foreground hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring" />
      }
    >
      {children}
    </AdminShell>
  );
}
