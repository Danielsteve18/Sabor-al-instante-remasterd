"use client";

import {
  useActionState,
  useEffect,
  useEffectEvent,
  startTransition,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";
import type { ScheduleDay } from "@/types/database";
import type { ReservaAction, ReservaState } from "@/types/reservas";
import { FloatingMessage } from "@/components/forms/FloatingMessage";
import {
  CONFIG_POR_DEFECTO,
  MAX_DIGITOS_TELEFONO,
  MIN_DIGITOS_TELEFONO,
  MIN_NOMBRE,
  sumarDias,
  type ConfigReservas,
} from "@/lib/reservations/rules";
import {
  PERSONAS_OPCIONES,
  diaSemana,
  fechaMinima,
  horasDelDia,
  mensajeDiaCerrado,
} from "@/lib/reservas";

type ReservaFormProps = {
  /** Server Action que guarda la reserva (`crearReserva`). */
  action: ReservaAction;
  /** Horario de la tabla `schedule` (lo lee la página en el servidor). */
  horarios: ScheduleDay[];
  /** Ajustes de `reservation_settings`: franjas, anticipación máxima. */
  config?: ConfigReservas;
  /** Con sesión no se piden nombre ni teléfono: la reserva queda a nombre del usuario. */
  conSesion?: boolean;
  /** Se llama cuando la reserva se guardó (por ejemplo, para cerrar un modal). */
  onDone?: () => void;
};

type Valores = {
  nombre: string;
  telefono: string;
  fecha: string;
  hora: string;
  personas: string;
};
type Campo = keyof Valores;
type Errores = Partial<Record<Campo, string>>;
type Aviso = { id: number; type: "error" | "success"; message: string };

const VACIO: Valores = {
  nombre: "",
  telefono: "",
  fecha: "",
  hora: "",
  personas: "",
};
const ORDEN: Campo[] = ["nombre", "telefono", "fecha", "hora", "personas"];
const noSuscribir = () => () => {};

function validar(v: Valores, conSesion: boolean): Errores {
  const e: Errores = {};
  if (!conSesion) {
    if (v.nombre.trim().length < MIN_NOMBRE) {
      e.nombre = `Escribe tu nombre (mínimo ${MIN_NOMBRE} caracteres).`;
    }
    const digitos = v.telefono.replace(/\D/g, "").length;
    if (digitos < MIN_DIGITOS_TELEFONO || digitos > MAX_DIGITOS_TELEFONO) {
      e.telefono = `El teléfono debe tener entre ${MIN_DIGITOS_TELEFONO} y ${MAX_DIGITOS_TELEFONO} dígitos.`;
    }
  }
  if (!v.fecha) e.fecha = "Debes seleccionar una fecha válida.";
  if (!v.hora) e.hora = "Selecciona una hora dentro del horario permitido.";
  if (!v.personas) e.personas = "Selecciona el número de personas.";
  return e;
}

function claseControl(error?: string) {
  return `h-[48px] w-full rounded-[10px] border bg-white/5 px-[14px] text-base text-brand-white transition-colors duration-300 [color-scheme:dark] placeholder:text-brand-gray/60 focus:outline-none focus:ring-[3px] disabled:cursor-not-allowed disabled:opacity-60 ${
    error
      ? "border-[#ff6b7a] ring-[3px] ring-[#ff6b7a]/20"
      : "border-white/10 focus:border-brand-olive focus:ring-brand-olive/25"
  }`;
}

function Etiqueta({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-brand-white">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-[#ff6b7a]">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Formulario de reserva reutilizable (página /reservar, bloque del home, admin).
 *
 * - Fecha: no permite días pasados, días cerrados (domingo) ni más allá de la anticipación máxima.
 * - Hora: solo las franjas que acepta el servidor para ese día (`franjasDelHorario`).
 * - Personas: 1, 2, 5, 10, 15 y 20.
 * - Con sesión no pide nombre ni teléfono.
 * - Los errores por campo que devuelve el servidor (`fieldErrors`) se muestran bajo cada campo.
 * - La validación final la hace el servidor (`action`).
 */
export function ReservaForm({
  action,
  horarios,
  config = CONFIG_POR_DEFECTO,
  conSesion = false,
  onDone,
}: ReservaFormProps) {
  const [state, formAction, pending] = useActionState<ReservaState, FormData>(
    action,
    null,
  );
  const [valores, setValores] = useState<Valores>(VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [avisoLocal, setAvisoLocal] = useState<Aviso | null>(null);
  const [descartado, setDescartado] = useState<ReservaState>(null);
  const [estadoPrevio, setEstadoPrevio] = useState<ReservaState>(state);
  const [version, setVersion] = useState(0);

  // Fecha mínima = hoy. En el servidor es "" y en el navegador la fecha local,
  // así no hay diferencias entre ambos al hidratar.
  const hoy = useSyncExternalStore(noSuscribir, fechaMinima, () => "");
  const limite = hoy ? sumarDias(hoy, config.max_days_ahead) : "";

  // Llegó un resultado nuevo del servidor: si fue éxito se limpia el formulario;
  // si no, los errores por campo se muestran bajo cada campo.
  if (state !== estadoPrevio) {
    setEstadoPrevio(state);
    setVersion((v) => v + 1);
    if (state?.ok) {
      setValores(VACIO);
      setErrores({});
    } else {
      setErrores(state?.fieldErrors ?? {});
    }
  }

  const terminar = useEffectEvent(() => onDone?.());
  useEffect(() => {
    if (state?.ok) terminar();
  }, [state]);

  const mensajeError = state?.error ?? Object.values(state?.fieldErrors ?? {})[0];
  const avisoServidor: Aviso | null =
    state && state !== descartado
      ? mensajeError
        ? { id: version, type: "error", message: mensajeError }
        : state.ok
          ? {
              id: version,
              type: "success",
              message: state.message ?? "Reserva creada correctamente.",
            }
          : null
      : null;
  const aviso = avisoLocal ?? avisoServidor;
  const claveAviso = avisoLocal ? `local-${avisoLocal.id}` : `servidor-${version}`;

  function avisar(type: Aviso["type"], message: string) {
    setAvisoLocal({ id: Date.now(), type, message });
  }

  function cerrarAviso() {
    setAvisoLocal(null);
    setDescartado(state);
  }

  const horas = valores.fecha
    ? horasDelDia(diaSemana(valores.fecha), horarios, config)
    : [];

  function cambiar(campo: Campo) {
    return (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const valor = e.target.value;
      setValores((v) => ({ ...v, [campo]: valor }));
      setErrores((er) => (er[campo] ? { ...er, [campo]: undefined } : er));
    };
  }

  function cambiarFecha(e: ChangeEvent<HTMLInputElement>) {
    const fecha = e.target.value;
    const limpiar = () => setValores((v) => ({ ...v, fecha: "", hora: "" }));

    if (!fecha) return limpiar();

    if (fecha < fechaMinima()) {
      avisar("error", "No puedes reservar en una fecha pasada. Selecciona una fecha futura.");
      return limpiar();
    }

    if (limite && fecha > limite) {
      avisar(
        "error",
        `Recibimos reservas con hasta ${config.max_days_ahead} días de anticipación.`,
      );
      return limpiar();
    }

    const dia = diaSemana(fecha);
    if (horasDelDia(dia, horarios, config).length === 0) {
      avisar("error", mensajeDiaCerrado(dia));
      return limpiar();
    }

    // Día válido: se guarda la fecha y se reinicia la hora (cambian las opciones)
    setValores((v) => ({ ...v, fecha, hora: "" }));
    setErrores((er) => ({ ...er, fecha: undefined, hora: undefined }));
  }

  function alEnviar(e: FormEvent<HTMLFormElement>) {
    // El envío se hace a mano (no con `action={...}`): así React no resetea
    // los campos cuando el servidor responde con un error y la persona no
    // pierde lo que ya eligió.
    e.preventDefault();

    const errs = validar(valores, conSesion);
    const primero = ORDEN.find((c) => errs[c]);
    if (primero) {
      setErrores(errs);
      avisar("error", errs[primero]!);
      return;
    }

    setErrores({});
    setAvisoLocal(null);
    const datos = new FormData(e.currentTarget);
    startTransition(() => formAction(datos));
  }

  const descrito = (campo: Campo) => (errores[campo] ? `${campo}-error` : undefined);

  return (
    <div className="@container">
      <form
        onSubmit={alEnviar}
        noValidate
        aria-busy={pending}
        className="grid gap-5"
      >
        {conSesion ? (
          <p className="text-sm text-brand-gray">
            Con tu sesión iniciada, la reserva queda a tu nombre. No necesitas escribir tus datos.
          </p>
        ) : (
          <div className="grid gap-5 @[30rem]:grid-cols-2">
            <Etiqueta id="nombre" label="Nombre completo" error={errores.nombre}>
              <input
                id="nombre"
                name="nombre"
                type="text"
                autoComplete="name"
                placeholder="Tu nombre y apellido"
                value={valores.nombre}
                onChange={cambiar("nombre")}
                aria-invalid={!!errores.nombre}
                aria-describedby={descrito("nombre")}
                className={claseControl(errores.nombre)}
              />
            </Etiqueta>
            <Etiqueta id="telefono" label="Teléfono" error={errores.telefono}>
              <input
                id="telefono"
                name="telefono"
                type="tel"
                autoComplete="tel"
                placeholder="+57 310 000 0000"
                value={valores.telefono}
                onChange={cambiar("telefono")}
                aria-invalid={!!errores.telefono}
                aria-describedby={descrito("telefono")}
                className={claseControl(errores.telefono)}
              />
            </Etiqueta>
          </div>
        )}

        <div className="grid gap-5 @[32rem]:grid-cols-3">
          <Etiqueta id="fecha" label="Fecha" error={errores.fecha}>
            <input
              id="fecha"
              name="fecha"
              type="date"
              min={hoy || undefined}
              max={limite || undefined}
              value={valores.fecha}
              onChange={cambiarFecha}
              aria-invalid={!!errores.fecha}
              aria-describedby={descrito("fecha")}
              className={claseControl(errores.fecha)}
            />
          </Etiqueta>
          <Etiqueta id="hora" label="Hora" error={errores.hora}>
            <select
              id="hora"
              name="hora"
              value={valores.hora}
              onChange={cambiar("hora")}
              disabled={!valores.fecha}
              aria-invalid={!!errores.hora}
              aria-describedby={descrito("hora")}
              className={claseControl(errores.hora)}
            >
              <option value="" disabled>
                {valores.fecha ? "Selecciona una hora" : "Elige la fecha"}
              </option>
              {horas.map((h) => (
                <option key={h.valor} value={h.valor}>
                  {h.etiqueta}
                </option>
              ))}
            </select>
          </Etiqueta>
          <Etiqueta id="personas" label="N.° de personas" error={errores.personas}>
            <select
              id="personas"
              name="personas"
              value={valores.personas}
              onChange={cambiar("personas")}
              aria-invalid={!!errores.personas}
              aria-describedby={descrito("personas")}
              className={claseControl(errores.personas)}
            >
              <option value="" disabled>
                Selecciona
              </option>
              {PERSONAS_OPCIONES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Etiqueta>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="mt-1 flex h-[52px] w-full cursor-pointer items-center justify-center gap-[10px] rounded-xl border-none bg-brand-olive px-5 text-[17px] font-bold text-brand-carbon transition-colors duration-300 hover:bg-brand-white disabled:cursor-wait disabled:opacity-60 disabled:hover:bg-brand-olive"
        >
          {pending && <i className="fa-solid fa-spinner fa-spin" aria-hidden="true" />}
          {pending ? "Enviando…" : "Reservar ahora"}
        </button>
      </form>

      {aviso && (
        <FloatingMessage
          key={claveAviso}
          type={aviso.type}
          message={aviso.message}
          onClose={cerrarAviso}
        />
      )}
    </div>
  );
}