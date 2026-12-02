import "server-only";

import { createClient, getSessionUser } from "@/lib/supabase/server";
import {
  CONFIG_POR_DEFECTO,
  ahoraEn,
  diaDeLaSemana,
  validarCampos,
  validarReglas,
  valoresDe,
  type CampoReserva,
  type ConfigReservas,
  type ContextoReserva,
  type FranjaDisponible,
  type HorarioDia,
  type ReservaCruda,
  type ResultadoValidacion,
} from "@/lib/reservations/rules";

export * from "@/lib/reservations/rules";

const CAMPOS: CampoReserva[] = ["fecha", "hora", "personas", "nombre", "telefono"];

/** Lee los campos de la reserva desde el FormData del formulario. */
export function leerFormulario(formData: FormData): ReservaCruda {
  const crudo: ReservaCruda = {};
  for (const campo of CAMPOS) {
    const valor = formData.get(campo);
    crudo[campo] = typeof valor === "string" ? valor : null;
  }
  return crudo;
}

/**
 * Lee de Supabase lo que hace falta para validar una fecha:
 * configuración, horario del día y cupo de cada franja.
 * Todas son lecturas públicas (RLS y grants de 0007), sirven para invitado y usuario.
 */
async function cargarContexto(
  fecha: string,
): Promise<{ ok: true; ctx: ContextoReserva } | { ok: false }> {
  const supabase = await createClient();

  const [ajustes, horario, disponibilidad] = await Promise.all([
    supabase
      .from("reservation_settings")
      .select("max_people_per_slot, slot_minutes, last_slot_before_close_minutes, max_days_ahead, timezone")
      .maybeSingle(),
    supabase
      .from("schedule")
      .select("closed, open_time, close_time")
      .eq("day_of_week", diaDeLaSemana(fecha))
      .maybeSingle(),
    supabase.rpc("reservation_availability", { p_date: fecha }),
  ]);

  // Sin horario no se puede decidir si el día está abierto: mejor avisar que adivinar.
  if (horario.error) {
    console.error("Error leyendo schedule:", horario.error.message);
    return { ok: false };
  }

  if (ajustes.error) {
    console.error("Error leyendo reservation_settings:", ajustes.error.message);
  }

  // Si falla la disponibilidad se sigue sin validar el cupo:
  // el trigger de la base lo valida de todas formas al insertar.
  if (disponibilidad.error) {
    console.error("Error en reservation_availability:", disponibilidad.error.message);
  }

  const config: ConfigReservas = (ajustes.data as ConfigReservas | null) ?? CONFIG_POR_DEFECTO;

  return {
    ok: true,
    ctx: {
      config,
      horario: horario.data as HorarioDia,
      franjas: disponibilidad.error ? null : ((disponibilidad.data ?? []) as FranjaDisponible[]),
      ahora: ahoraEn(config.timezone),
    },
  };
}

/**
 * Valida una reserva en el servidor antes de escribirla (SAB-31).
 * La misma función sirve para invitado y para usuario con sesión:
 * - con sesión, la reserva queda a nombre del usuario y no pide nombre ni teléfono;
 * - sin sesión, exige nombre y teléfono del invitado.
 *
 * Campos del formulario (atributo name): fecha (YYYY-MM-DD), hora (HH:MM), personas,
 * nombre y telefono.
 *
 * Uso en una Server Action:
 *   const crudo = leerFormulario(formData);
 *   const resultado = await validarReserva(crudo);
 *   if (!resultado.ok) return aEstadoFormulario(resultado);
 *   const { error } = await supabase.from("reservations").insert(resultado.data);
 *   if (error) return aEstadoFormulario(traducirErrorReserva(error, valoresDe(crudo)));
 */
export async function validarReserva(
  entrada: FormData | ReservaCruda,
  opciones: { userId?: string | null } = {},
): Promise<ResultadoValidacion> {
  const crudo = entrada instanceof FormData ? leerFormulario(entrada) : entrada;

  const values = valoresDe(crudo);

  const userId = opciones.userId !== undefined
    ? opciones.userId
    : ((await getSessionUser())?.id ?? null);

  // 1. Formato de los campos (no consulta la base).
  const campos = validarCampos(crudo, userId);
  if (!campos.ok) return campos;

  // 2. Reglas que dependen de la base: horario y cupo.
  const contexto = await cargarContexto(campos.data.reserved_date);
  if (!contexto.ok) {
    return {
      ok: false,
      error: "No pudimos comprobar la disponibilidad. Intenta de nuevo en unos minutos.",
      fieldErrors: {},
      values,
    };
  }

  return validarReglas(campos.data, contexto.ctx, values);
}
