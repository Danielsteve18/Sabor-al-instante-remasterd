"use client";

import { useEffect } from "react";
import { ErrorState } from "@/components/ui/ErrorState";

/** Se muestra si falla la lectura del menú (por ejemplo, la BD no responde). */
export default function MenuError({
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
    // El detalle técnico queda en consola; la página muestra solo un mensaje claro.
    console.error("Error al cargar el menú:", error.message, error.cause ?? "");
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-brand-night px-[15px] pb-[100px] pt-[160px]">
      <ErrorState
        title="No pudimos cargar el menú"
        onRetry={() => (unstable_retry ?? reset)?.()}
      >
        Hubo un problema al consultar los platos. Revisa tu conexión e inténtalo
        de nuevo en unos segundos.
      </ErrorState>
    </main>
  );
}
