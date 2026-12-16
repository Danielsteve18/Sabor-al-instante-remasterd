import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";

/** Se muestra al navegar a /blog. Mismo ancho y tono claro que la página real. */
export default function BlogLoading() {
  return (
    <main className="mx-auto min-h-screen max-w-4xl px-4 py-10">
      <SkeletonGroup label="Cargando publicaciones…" className="flex flex-col gap-8">
        <Skeleton tone="light" className="h-9 w-32" />
        <div className="grid gap-6 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col gap-3 rounded-md p-4">
              <Skeleton tone="light" className="aspect-video w-full" />
              <Skeleton tone="light" className="h-4 w-24" />
              <Skeleton tone="light" className="h-6 w-3/4" />
              <Skeleton tone="light" className="h-4 w-full" />
            </div>
          ))}
        </div>
      </SkeletonGroup>
    </main>
  );
}
