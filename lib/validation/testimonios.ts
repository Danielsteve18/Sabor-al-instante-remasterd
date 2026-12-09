export type TestimonioCampos = {
  author_name: string;
  content: string;
  rating: number;
  approved: boolean;
  sort_order: number;
};

export type TestimonioErrores = Partial<Record<keyof TestimonioCampos | "body", string>>;

export type TestimonioResultado =
  | { ok: true; value: Partial<TestimonioCampos> }
  | { ok: false; errors: TestimonioErrores };

/**
 * Valida el cuerpo JSON de un testimonio.
 * - `parcial: false` (POST): `author_name` y `content` son obligatorios.
 * - `parcial: true` (PATCH): solo se validan los campos presentes y debe haber al menos uno.
 */
export function validarTestimonio(
  body: unknown,
  opciones: { parcial: boolean },
): TestimonioResultado {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, errors: { body: "El cuerpo debe ser un objeto JSON." } };
  }

  const b = body as Record<string, unknown>;
  const value: Partial<TestimonioCampos> = {};
  const errors: TestimonioErrores = {};

  if (b.author_name !== undefined || !opciones.parcial) {
    const v = typeof b.author_name === "string" ? b.author_name.trim() : "";
    if (v.length < 2 || v.length > 80) {
      errors.author_name = "El autor debe tener entre 2 y 80 caracteres.";
    } else {
      value.author_name = v;
    }
  }

  if (b.content !== undefined || !opciones.parcial) {
    const v = typeof b.content === "string" ? b.content.trim() : "";
    if (v.length < 10 || v.length > 600) {
      errors.content = "El testimonio debe tener entre 10 y 600 caracteres.";
    } else {
      value.content = v;
    }
  }

  if (b.rating !== undefined) {
    if (typeof b.rating === "number" && Number.isInteger(b.rating) && b.rating >= 1 && b.rating <= 5) {
      value.rating = b.rating;
    } else {
      errors.rating = "La calificación debe ser un entero entre 1 y 5.";
    }
  }

  if (b.approved !== undefined) {
    if (typeof b.approved === "boolean") {
      value.approved = b.approved;
    } else {
      errors.approved = "approved debe ser true (publicado) o false (oculto).";
    }
  }

  if (b.sort_order !== undefined) {
    if (
      typeof b.sort_order === "number" &&
      Number.isInteger(b.sort_order) &&
      b.sort_order >= 0 &&
      b.sort_order <= 100000
    ) {
      value.sort_order = b.sort_order;
    } else {
      errors.sort_order = "El orden debe ser un entero entre 0 y 100000.";
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  if (opciones.parcial && Object.keys(value).length === 0) {
    return { ok: false, errors: { body: "No hay campos para actualizar." } };
  }

  return { ok: true, value };
}
