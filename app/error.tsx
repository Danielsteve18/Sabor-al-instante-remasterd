"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/ErrorState";

/** Error genérico del sitio público: cualquier página sin su propio error.tsx. */
export default function RootError({
  error,
  unstable_retry,
  reset,
}: {
  error: Error & { digest?: string };
  /** Next 16: vuelve a pedir los datos al servidor. */
  unstable_retry?: () => void;
  /** Next anterior: solo re-dibuja el segmento. */
  reset?: () => void;
}) {
  useEffect(() => {
    console.error("Error de página:", error.message, error.digest ?? "");
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-brand-night px-[15px] pb-[100px] pt-[160px]">
      <ErrorState title="Algo salió mal" onRetry={() => (unstable_retry ?? reset)?.()}>
        Tuvimos un problema al cargar esta página. Inténtalo de nuevo en unos segundos.
      </ErrorState>
    </main>
  );
}
