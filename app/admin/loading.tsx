import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";

/** Se muestra dentro del layout del admin mientras carga cada sección. */
export default function AdminLoading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10">
      <SkeletonGroup label="Cargando el panel…" className="space-y-6">
        <Skeleton tone="light" className="h-8 w-56" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} tone="light" className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton tone="light" className="h-64 w-full rounded-xl" />
      </SkeletonGroup>
    </main>
  );
}
