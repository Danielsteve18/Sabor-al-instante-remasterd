/**
 * Reglas de reserva (SAB-31). Funciones puras, sin acceso a red ni a Supabase:
 * se pueden importar desde el servidor y desde el formulario del navegador.
 *
 * Son las mismas reglas que aplica la base de datos (supabase/migrations/0007_reservas.sql).
 * Si cambia una, hay que cambiar la otra. Detalle en docs/base-datos/reservas.md.
 */

// ---------- Constantes del negocio ----------

/** RF-08: opciones de número de personas. */
export const OPCIONES_PERSONAS = [1, 2, 5, 10, 15, 20] as const;

export const MIN_NOMBRE = 3;
export const MAX_NOMBRE = 80;
export const MIN_DIGITOS_TELEFONO = 7;
export const MAX_DIGITOS_TELEFONO = 15;

const FECHA_RE = /^\d{4}-\d{2}-\d{2}$/;
const HORA_RE = /^([01]\d|2[0-3]):([0-5]\d)(:00)?$/;
const NOMBRE_RE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;

const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

// ---------- Tipos ----------

/** Nombres de los campos del formulario de reserva (atributo name de cada input). */
export type CampoReserva = "fecha" | "hora" | "personas" | "nombre" | "telefono";

export type FieldErrors = Partial<Record<CampoReserva, string>>;

/** Lo que llega del formulario, sin validar. */
export type ReservaCruda = Partial<Record<CampoReserva, string | number | null | undefined>>;

/** Valores tal como los escribió el usuario, para volver a llenar el formulario. */
export type ReservaValores = Record<CampoReserva, string>;

/** Datos listos para insertar en public.reservations. */
export type ReservaValida = {
  user_id: string | null;
  guest_name: string | null;
  guest_phone: string | null;
  reserved_date: string; // YYYY-MM-DD
  reserved_time: string; // HH:MM
  people: number;
};

export type ResultadoValidacion =
  | { ok: true; data: ReservaValida }
  | { ok: false; error?: string; fieldErrors: FieldErrors; values: ReservaValores };

/**
 * Estado para useActionState en el formulario (mismo estilo que RegistroState).
 * Una Server Action de reserva devuelve este tipo.
 */
export type ReservaFormState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: FieldErrors;
  values?: ReservaValores;
} | null;

/** Configuración de public.reservation_settings. */
export type ConfigReservas = {
  max_people_per_slot: number;
  slot_minutes: number;
  last_slot_before_close_minutes: number;
  max_days_ahead: number;
  timezone: string;
};

/** Fila de public.schedule para el día pedido. null = no hay horario cargado. */
export type HorarioDia = {
  closed: boolean;
  open_time: string | null; // HH:MM o HH:MM:SS
  close_time: string | null;
} | null;

/** Fila de reservation_availability(p_date). */
export type FranjaDisponible = {
  slot_time: string;
  remaining: number;
};

export type ContextoReserva = {
  config: ConfigReservas;
  horario: HorarioDia;
  /** null = no se pudo consultar; no se valida el cupo (la base lo hará al insertar). */
  franjas: FranjaDisponible[] | null;
  /** Fecha y minuto actuales en la zona horaria del restaurante. */
  ahora: { fecha: string; minutos: number };
};

/** Valores por defecto, iguales a los de la migración 0007. */
export const CONFIG_POR_DEFECTO: ConfigReservas = {
  max_people_per_slot: 40,
  slot_minutes: 30,
  last_slot_before_close_minutes: 60,
  max_days_ahead: 60,
  timezone: "America/Bogota",
};

// ---------- Utilidades de fecha y hora ----------

/** "19:30" o "19:30:00" -> 1170. Devuelve null si no es una hora válida. */
export function horaAMinutos(hora: string | null | undefined): number | null {
  if (!hora) return null;
  const m = HORA_RE.exec(hora.trim());
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

export function minutosAHora(minutos: number): string {
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** true si "YYYY-MM-DD" es una fecha que existe en el calendario. */
export function esFechaReal(fecha: string): boolean {
  if (!FECHA_RE.test(fecha)) return false;
  const [y, m, d] = fecha.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Día de la semana de "YYYY-MM-DD" (0 = domingo), igual que schedule.day_of_week. */
export function diaDeLaSemana(fecha: string): number {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function nombreDelDia(fecha: string): string {
  return DIAS[diaDeLaSemana(fecha)];
}

/** "domingo" -> "domingos"; "lunes" -> "lunes". */
function plural(dia: string): string {
  return dia.endsWith("s") ? dia : `${dia}s`;
}

export function sumarDias(fecha: string, dias: number): string {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** Fecha (YYYY-MM-DD) y minuto del día actuales en una zona horaria. */
export function ahoraEn(timezone: string, ahora: Date = new Date()): { fecha: string; minutos: number } {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(ahora);
  const p = (tipo: string) => partes.find((x) => x.type === tipo)?.value ?? "00";
  return {
    fecha: `${p("year")}-${p("month")}-${p("day")}`,
    minutos: Number(p("hour")) * 60 + Number(p("minute")),
  };
}

/** Solo los dígitos del teléfono: "300 123-4567" -> "3001234567". */
export function normalizarTelefono(telefono: string): string {
  return telefono.replace(/\D/g, "");
}

/** Franjas válidas de un día según el horario: ["12:00", "12:30", ...]. */
export function franjasDelHorario(horario: HorarioDia, config: ConfigReservas): string[] {
  if (!horario || horario.closed) return [];
  const apertura = horaAMinutos(horario.open_time);
  const cierre = horaAMinutos(horario.close_time);
  if (apertura === null || cierre === null) return [];
  const ultima = cierre - config.last_slot_before_close_minutes;
  const franjas: string[] = [];
  for (let t = apertura; t <= ultima; t += config.slot_minutes) {
    franjas.push(minutosAHora(t));
  }
  return franjas;
}

// ---------- Paso 1: formato de los campos ----------

function texto(valor: unknown): string {
  return valor === null || valor === undefined ? "" : String(valor).trim();
}

export function valoresDe(crudo: ReservaCruda): ReservaValores {
  return {
    fecha: texto(crudo.fecha),
    hora: texto(crudo.hora),
    personas: texto(crudo.personas),
    nombre: texto(crudo.nombre).replace(/\s+/g, " "),
    telefono: texto(crudo.telefono),
  };
}

/**
 * Revisa que cada campo tenga un formato válido.
 * Con sesión (userId) no pide nombre ni teléfono: la reserva queda a nombre del usuario (RF-10).
 */
export function validarCampos(
  crudo: ReservaCruda,
  userId: string | null,
): ResultadoValidacion {
  const values = valoresDe(crudo);
  const fieldErrors: FieldErrors = {};

  if (!values.fecha) {
    fieldErrors.fecha = "Elige la fecha de tu reserva.";
  } else if (!esFechaReal(values.fecha)) {
    fieldErrors.fecha = "La fecha no es válida.";
  }

  const minutos = horaAMinutos(values.hora);
  if (!values.hora) {
    fieldErrors.hora = "Elige la hora de tu reserva.";
  } else if (minutos === null) {
    fieldErrors.hora = "La hora no es válida.";
  }

  const personas = Number(values.personas);
  if (!values.personas) {
    fieldErrors.personas = "Elige para cuántas personas es la reserva.";
  } else if (!(OPCIONES_PERSONAS as readonly number[]).includes(personas)) {
    fieldErrors.personas = `Elige una de las opciones: ${OPCIONES_PERSONAS.join(", ")} personas.`;
  }

  let guestName: string | null = null;
  let guestPhone: string | null = null;

  if (!userId) {
    if (values.nombre.length < MIN_NOMBRE) {
      fieldErrors.nombre = `Escribe tu nombre (mínimo ${MIN_NOMBRE} caracteres).`;
    } else if (values.nombre.length > MAX_NOMBRE) {
      fieldErrors.nombre = `El nombre no puede pasar de ${MAX_NOMBRE} caracteres.`;
    } else if (!NOMBRE_RE.test(values.nombre)) {
      fieldErrors.nombre = "El nombre solo puede tener letras, espacios, puntos, apóstrofos y guiones.";
    } else {
      guestName = values.nombre;
    }

    const digitos = normalizarTelefono(values.telefono);
    if (!values.telefono) {
      fieldErrors.telefono = "Escribe un teléfono para confirmar tu reserva.";
    } else if (/[^\d\s()+-]/.test(values.telefono)) {
      fieldErrors.telefono = "El teléfono solo puede tener números, espacios, guiones, paréntesis y +.";
    } else if (digitos.length < MIN_DIGITOS_TELEFONO || digitos.length > MAX_DIGITOS_TELEFONO) {
      fieldErrors.telefono = `El teléfono debe tener entre ${MIN_DIGITOS_TELEFONO} y ${MAX_DIGITOS_TELEFONO} dígitos.`;
    } else {
      guestPhone = digitos;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors, values };
  }

  return {
    ok: true,
    data: {
      user_id: userId,
      guest_name: guestName,
      guest_phone: guestPhone,
      reserved_date: values.fecha,
      reserved_time: minutosAHora(minutos as number),
      people: personas,
    },
  };
}

// ---------- Paso 2: reglas del negocio ----------

/** Hasta 3 horas con cupo suficiente, las más cercanas a la pedida. */
function alternativas(franjas: FranjaDisponible[], hora: number, personas: number): string[] {
  return franjas
    .filter((f) => f.remaining >= personas)
    .map((f) => horaAMinutos(f.slot_time) as number)
    .filter((t) => t !== hora)
    .sort((a, b) => Math.abs(a - hora) - Math.abs(b - hora) || a - b)
    .slice(0, 3)
    .sort((a, b) => a - b)
    .map(minutosAHora);
}

/**
 * RF-09: fecha futura, día abierto, hora dentro del horario y cupo disponible.
 * Recibe datos ya validados por validarCampos y el contexto leído de la base.
 */
export function validarReglas(
  data: ReservaValida,
  ctx: ContextoReserva,
  values: ReservaValores,
): ResultadoValidacion {
  const { config, horario, franjas, ahora } = ctx;
  const falla = (fieldErrors: FieldErrors): ResultadoValidacion => ({ ok: false, fieldErrors, values });

  const fecha = data.reserved_date;
  const hora = horaAMinutos(data.reserved_time) as number;

  if (fecha < ahora.fecha) {
    return falla({ fecha: "Esa fecha ya pasó. Elige una fecha desde hoy en adelante." });
  }

  const limite = sumarDias(ahora.fecha, config.max_days_ahead);
  if (fecha > limite) {
    return falla({
      fecha: `Recibimos reservas con hasta ${config.max_days_ahead} días de anticipación (hasta el ${limite}).`,
    });
  }

  const dias = plural(nombreDelDia(fecha));
  const delHorario = franjasDelHorario(horario, config);

  if (delHorario.length === 0) {
    return falla({ fecha: `Los ${dias} el restaurante está cerrado. Elige otro día.` });
  }

  if (fecha === ahora.fecha && hora <= ahora.minutos) {
    return falla({ hora: "Esa hora ya pasó. Elige una hora más tarde." });
  }

  if (!delHorario.includes(data.reserved_time)) {
    return falla({
      hora: `Los ${dias} recibimos reservas de ${delHorario[0]} a ${delHorario[delHorario.length - 1]}, cada ${config.slot_minutes} minutos.`,
    });
  }

  if (franjas) {
    const franja = franjas.find((f) => horaAMinutos(f.slot_time) === hora);
    const libres = franja ? franja.remaining : 0;

    if (libres < data.people) {
      const otras = alternativas(franjas, hora, data.people);
      const sugerencia = otras.length > 0
        ? ` Horas con cupo ese día: ${otras.join(", ")}.`
        : " Ese día no queda cupo para ese número de personas; prueba otra fecha.";
      const motivo = libres === 0
        ? `No queda cupo a las ${data.reserved_time}.`
        : `A las ${data.reserved_time} solo quedan ${libres} lugares.`;
      return falla({ hora: motivo + sugerencia });
    }
  }

  return { ok: true, data };
}

// ---------- Errores de la base de datos ----------

type ErrorSupabase = { code?: string; message?: string; details?: string | null };

/**
 * Traduce el error que devuelve Supabase al insertar o actualizar una reserva.
 * Sirve para el caso en que otra persona tomó el último cupo entre la
 * validación y el insert. Códigos definidos en 0007_reservas.sql.
 */
export function traducirErrorReserva(
  error: ErrorSupabase,
  values: ReservaValores,
): Extract<ResultadoValidacion, { ok: false }> {
  const detalle = error.details ?? "";
  const falla = (fieldErrors: FieldErrors, mensaje?: string) => ({
    ok: false as const,
    fieldErrors,
    values,
    ...(mensaje ? { error: mensaje } : {}),
  });

  switch (error.message) {
    case "reserva_fecha_pasada":
      return falla({ fecha: "La fecha y hora de la reserva ya pasaron." });
    case "reserva_fecha_lejana":
      return falla({ fecha: detalle || "Esa fecha supera los días de anticipación permitidos." });
    case "reserva_dia_cerrado":
      return falla({ fecha: "El restaurante no abre ese día. Elige otro día." });
    case "reserva_fuera_de_horario":
      return falla({ hora: detalle || "Esa hora no está dentro del horario de reservas." });
    case "reserva_personas_invalidas":
      return falla({ personas: `Elige una de las opciones: ${OPCIONES_PERSONAS.join(", ")} personas.` });
    case "reserva_sin_cupo":
      return falla({ hora: `Alguien acaba de tomar ese cupo. ${detalle} Elige otra hora.`.replace(/\s+/g, " ").trim() });
    case "reserva_transicion_invalida":
      return falla({}, "Esta reserva ya no se puede modificar.");
  }

  if (error.code === "23505") {
    return falla({ hora: "Ya tienes una reserva activa en esa fecha y hora." });
  }
  if (error.code === "23514") {
    return falla({}, "Revisa los datos de la reserva: hay un valor que no es válido.");
  }
  if (error.code === "42501") {
    return falla({}, "No tienes permiso para hacer esta reserva. Inicia sesión e intenta de nuevo.");
  }

  return falla({}, "No pudimos guardar tu reserva. Intenta de nuevo en unos minutos.");
}

/** Convierte el resultado en el estado que espera el formulario. */
export function aEstadoFormulario(resultado: ResultadoValidacion): ReservaFormState {
  if (resultado.ok) return { ok: true };
  return { error: resultado.error, fieldErrors: resultado.fieldErrors, values: resultado.values };
}
