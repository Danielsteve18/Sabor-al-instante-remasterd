import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ReservaAcciones } from "@/components/admin/ReservaAcciones";
import {
  AVISOS_ERROR,
  AVISOS_OK,
  ETIQUETA_ESTADO,
  formatearCreada,
  formatearFecha,
  formatearHora,
  unico,
} from "@/lib/admin/reservas";
import { createClient } from "@/lib/supabase/server";
import type { ReservationStatus } from "@/types/database";

export const metadata: Metadata = { title: "Detalle de reserva · Admin · Sabor al Instante" };

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function ReservaDetallePage({ params, searchParams }: Props) {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      <Suspense fallback={<p className="text-muted-foreground">Cargando reserva…</p>}>
        <Detalle params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Detalle({ params, searchParams }: Props) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const query = await searchParams;
  const volverParam = unico(query.volver);
  // Solo se acepta una ruta del propio módulo.
  const lista = volverParam?.startsWith("/admin/reservas") ? volverParam : "/admin/reservas";
  const aviso = {
    ok: AVISOS_OK[unico(query.ok) ?? ""],
    error: AVISOS_ERROR[unico(query.error) ?? ""],
  };

  const supabase = await createClient();
  const { data: reserva, error } = await supabase
    .from("reservations")
    .select("id, user_id, guest_name, guest_phone, reserved_date, reserved_time, people, status, created_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer la reserva: ${error.message}`);
  if (!reserva) notFound();

  let perfil: { full_name: string | null; phone: string | null } | null = null;
  if (reserva.user_id) {
    const { data } = await supabase
      .from("profiles")
      .select("full_name, phone")
      .eq("id", reserva.user_id)
      .maybeSingle();
    perfil = data;
  }

  const nombre = reserva.guest_name || perfil?.full_name || "Sin nombre";
  const telefono = reserva.guest_phone || perfil?.phone || "No registrado";
  const status = reserva.status as ReservationStatus;
  // Después de actuar se vuelve al detalle, que conserva el enlace a la lista filtrada.
  const volverDetalle = `/admin/reservas/${reserva.id}?volver=${encodeURIComponent(lista)}`;

  return (
    <>
      <header className="flex flex-col gap-2">
        <Link href={lista} className="text-sm font-semibold text-primary underline">
          ← Volver a reservas
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Reserva #{reserva.id}</h1>
      </header>

      {aviso.ok && (
        <p role="status" className="rounded-md border border-border bg-card px-4 py-3 text-card-foreground">
          {aviso.ok}
        </p>
      )}
      {aviso.error && (
        <p role="alert" className="rounded-md border border-destructive px-4 py-3 text-destructive">
          {aviso.error}
        </p>
      )}

      <dl className="grid gap-4 rounded-lg border border-border bg-card p-4 text-card-foreground sm:grid-cols-2">
        <Dato titulo="Estado" valor={ETIQUETA_ESTADO[status]} />
        <Dato titulo="Personas" valor={String(reserva.people)} />
        <Dato titulo="Fecha" valor={formatearFecha(reserva.reserved_date)} />
        <Dato titulo="Hora" valor={formatearHora(reserva.reserved_time)} />
        <Dato titulo="Nombre" valor={nombre} />
        <Dato titulo="Teléfono" valor={telefono} />
        <Dato titulo="Tipo de cliente" valor={reserva.user_id ? "Con cuenta" : "Invitado"} />
        <Dato titulo="Creada" valor={formatearCreada(reserva.created_at)} />
      </dl>

      <ReservaAcciones id={reserva.id} status={status} volver={volverDetalle} />
    </>
  );
}

function Dato({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <div>
      <dt className="text-sm text-muted-foreground">{titulo}</dt>
      <dd className="font-medium">{valor}</dd>
    </div>
  );
}
