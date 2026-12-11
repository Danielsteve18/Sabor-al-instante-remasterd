import { redirect } from "next/navigation";
import { esAdmin, listarCategorias } from "@/lib/dishes/admin";
import { PlatoForm } from "@/components/admin/plato-form";
import { crearPlato } from "../actions";

export default async function NuevoPlatoPage() {
  if (!(await esAdmin())) redirect("/login?next=/admin/platos/nuevo");
  const categorias = await listarCategorias();
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-bold text-foreground">Nuevo plato</h1>
      <PlatoForm accion={crearPlato} categorias={categorias} textoBoton="Crear plato" />
    </main>
  );
}
