"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/ErrorState";

/** Error dentro del panel: se muestra dentro del layout del admin (el menú lateral sigue visible). */
export default function AdminError({
  error,
  unstable_retry,
  reset,
}: {
  error: Error & { digest?: string };
  unstable_retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error("Error en el admin:", error.message, error.digest ?? "");
  }, [error]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-16">
      <ErrorState
        tone="light"
        title="No pudimos cargar esta sección"
        onRetry={() => (unstable_retry ?? reset)?.()}
      >
        Revisa tu conexión e inténtalo de nuevo.
      </ErrorState>
    </main>
  );
}
