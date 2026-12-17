import "server-only";
import { createClient } from "@/lib/supabase/server";

export const LIMITES = {
  nombreMin: 2,
  nombreMax: 80,
  mensajeMin: 10,
  mensajeMax: 2000,
  maxEnlaces: 2,
  segundosMinimos: 3,
} as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type CampoContacto = "nombre" | "correo" | "mensaje";

/** Datos tal como llegan del formulario o del JSON. */
export type ContactoCrudo = {
  nombre?: unknown;
  correo?: unknown;
  mensaje?: unknown;
  sitio_web?: unknown; // trampa (honeypot): una persona no lo ve ni lo llena
  tiempo_llenado?: unknown; // milisegundos entre mostrar el formulario y enviarlo (medidos en el navegador)
};

export type ResultadoContacto =
  | { ok: true; mensaje: string }
  | { ok: false; error?: string; fieldErrors: Partial<Record<CampoContacto, string>> };

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/**
 * Protección básica contra spam: campo trampa y tiempo mínimo de llenado.
 * El tiempo lo mide el navegador (inicio y fin con el mismo reloj). Antes se comparaba la hora
 * del servidor con la del navegador, y si el reloj del visitante iba adelantado unos segundos
 * su mensaje se descartaba como spam aunque lo hubiera escrito una persona.
 */
export function pareceSpam(crudo: ContactoCrudo): boolean {
  if (texto(crudo.sitio_web)) return true;
  const llenado = Number(crudo.tiempo_llenado);
  if (Number.isFinite(llenado) && llenado >= 0 && llenado < LIMITES.segundosMinimos * 1000) {
    return true;
  }
  return false;
}

/** Valida nombre, correo y mensaje. */
export function validarContacto(crudo: ContactoCrudo) {
  const nombre = texto(crudo.nombre).replace(/\s+/g, " ");
  const correo = texto(crudo.correo).toLowerCase();
  const mensaje = texto(crudo.mensaje);
  const fieldErrors: Partial<Record<CampoContacto, string>> = {};

  if (nombre.length < LIMITES.nombreMin || nombre.length > LIMITES.nombreMax) {
    fieldErrors.nombre = `Escribe tu nombre (entre ${LIMITES.nombreMin} y ${LIMITES.nombreMax} caracteres).`;
  }
  if (!EMAIL_RE.test(correo) || correo.length > 254) {
    fieldErrors.correo = "Escribe un correo válido, por ejemplo nombre@correo.com.";
  }
  if (mensaje.length < LIMITES.mensajeMin || mensaje.length > LIMITES.mensajeMax) {
    fieldErrors.mensaje = `El mensaje debe tener entre ${LIMITES.mensajeMin} y ${LIMITES.mensajeMax} caracteres.`;
  } else if ((mensaje.match(/https?:\/\//gi) ?? []).length > LIMITES.maxEnlaces) {
    fieldErrors.mensaje = `El mensaje no puede tener más de ${LIMITES.maxEnlaces} enlaces.`;
  }

  return { nombre, correo, mensaje, fieldErrors };
}

/** Valida y guarda el mensaje en contact_messages (SAB-37). */
export async function guardarMensajeContacto(crudo: ContactoCrudo): Promise<ResultadoContacto> {
  const datos = validarContacto(crudo);
  const exito = `¡Gracias, ${datos.nombre || "por escribirnos"}! Recibimos tu mensaje y te responderemos pronto.`;

  // Al spam se le responde "éxito" sin guardar nada, para no darle pistas al bot.
  if (pareceSpam(crudo)) return { ok: true, mensaje: exito };

  if (Object.keys(datos.fieldErrors).length > 0) {
    return { ok: false, fieldErrors: datos.fieldErrors };
  }

  const supabase = await createClient();
  // Sin .select(): un visitante puede insertar, pero RLS no le deja leer los mensajes.
  const { error } = await supabase
    .from("contact_messages")
    .insert({ name: datos.nombre, email: datos.correo, message: datos.mensaje });

  if (error) {
    console.error("Error guardando contacto:", error.code, error.message);
    return { ok: false, error: "No pudimos enviar tu mensaje. Intenta de nuevo en unos minutos.", fieldErrors: {} };
  }

  return { ok: true, mensaje: exito };
}
