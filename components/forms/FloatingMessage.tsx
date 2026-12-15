"use client";

import { useEffect, useRef, useState } from "react";
import { IconCheckCircle, IconX, IconXCircle } from "@/components/ui/Icons";

type FloatingMessageProps = {
  type: "error" | "success";
  message: string;
  /** Se llama al cerrarse (por el botón o por el tiempo). */
  onClose: () => void;
  /** Milisegundos visible. Por defecto 5 s, como el sitio original. */
  duration?: number;
};

const estilos = {
  error: {
    caja: "border-[#dc3545]/40 bg-[#3a2222] text-[#ff6b7a]",
    Icono: IconXCircle,
    colorIcono: "text-[#dc3545]",
    rol: "alert" as const,
  },
  success: {
    caja: "border-[#8fae56]/40 bg-[#2e3425] text-[#a8d46f]",
    Icono: IconCheckCircle,
    colorIcono: "text-[#8fae56]",
    rol: "status" as const,
  },
};

/**
 * Mensaje flotante (arriba y al centro de la pantalla) de éxito o error,
 * como `.mensaje-alerta` del sitio original: baja suave, se queda 5 s y se
 * desvanece. Se puede cerrar con la X.
 */
export function FloatingMessage({
  type,
  message,
  onClose,
  duration = 5000,
}: FloatingMessageProps) {
  const [visible, setVisible] = useState(false);
  const alCerrar = useRef(onClose);

  useEffect(() => {
    alCerrar.current = onClose;
  });

  useEffect(() => {
    const entrada = requestAnimationFrame(() => setVisible(true));
    const salida = setTimeout(() => setVisible(false), duration);
    const fin = setTimeout(() => alCerrar.current(), duration + 300);
    return () => {
      cancelAnimationFrame(entrada);
      clearTimeout(salida);
      clearTimeout(fin);
    };
  }, [duration]);

  const s = estilos[type];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[110px] z-[1100] flex justify-center px-[15px]">
      <div
        role={s.rol}
        className={`pointer-events-auto flex w-full max-w-[480px] items-center gap-3 rounded-[10px] border px-5 py-[15px] text-[15px] shadow-[0_8px_30px_rgba(0,0,0,0.4)] transition-[opacity,transform] duration-300 ${s.caja} ${
          visible ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
        }`}
      >
        <s.Icono className={`h-5 w-5 ${s.colorIcono}`} />
        <span className="flex-1">{message}</span>
        <button
          type="button"
          onClick={() => {
            setVisible(false);
            setTimeout(() => alCerrar.current(), 300);
          }}
          aria-label="Cerrar mensaje"
          className="cursor-pointer rounded border-none bg-transparent p-1 text-current opacity-70 transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <IconX />
        </button>
      </div>
    </div>
  );
}
