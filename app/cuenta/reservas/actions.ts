"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cancelarReserva } from "@/lib/reservations/mine";

export async function cancelar(formData: FormData) {
  const resultado = await cancelarReserva(Number(formData.get("id")));
  revalidatePath("/cuenta/reservas");
  if (!resultado.ok) {
    redirect(`/cuenta/reservas?error=${encodeURIComponent(resultado.error)}`);
  }
  redirect("/cuenta/reservas?ok=1");
}
