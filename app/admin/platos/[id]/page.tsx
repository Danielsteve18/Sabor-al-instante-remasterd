import { notFound, redirect } from "next/navigation";
import { esAdmin, listarCategorias, obtenerPlato } from "@/lib/dishes/admin";
import { PlatoForm } from "@/components/admin/plato-form";
import { actualizarPlato } from "../actions";

type Props = { params: Promise<{ id: string }> };

export default async function EditarPlatoPage({ params }: Props) {
  const { id } = await params;
  if (!(await esAdmin())) redirect(`/login?next=/admin/platos/${id}`);

  const plato = await obtenerPlato(Number(id));
  if (!plato) notFound();
  const categorias = await listarCategorias();

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-10">
      <h1 className="text-2xl font-bold text-foreground">Editar: {plato.name}</h1>
      <PlatoForm
        accion={actualizarPlato.bind(null, plato.id)}
        categorias={categorias}
        textoBoton="Guardar cambios"
        inicial={{
          name: plato.name,
          description: plato.description ?? "",
          price: String(plato.price),
          category_id: String(plato.category_id),
          available: plato.available,
          image_url: plato.image_url,
        }}
      />
    </main>
  );
}
