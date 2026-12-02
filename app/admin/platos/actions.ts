"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { subirImagenPlato } from "@/lib/storage";

export async function subirImagen(formData: FormData) {
  const dishId = Number(formData.get("dish_id"));
  const archivo = formData.get("imagen");

  if (!Number.isInteger(dishId) || dishId <= 0) {
    redirect(`/admin/platos?error=${encodeURIComponent("Elige un plato.")}`);
  }

  const resultado = await subirImagenPlato(dishId, archivo instanceof File ? archivo : null);
  if (!resultado.ok) {
    redirect(`/admin/platos?error=${encodeURIComponent(resultado.error)}`);
  }

  revalidatePath("/admin/platos");
  redirect(`/admin/platos?ok=${dishId}`);
}
