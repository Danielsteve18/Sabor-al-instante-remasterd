"use client";

import { useState, type FormEvent } from "react";

interface ContactValues {
  name: string;
  email: string;
  phone: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof ContactValues, string>>;
type SubmitStatus = "idle" | "submitting" | "success" | "error";

const INITIAL_VALUES: ContactValues = {
  name: "",
  email: "",
  phone: "",
  message: "",
};

function validateClient(values: ContactValues): FieldErrors {
  const errors: FieldErrors = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = "Ingresa tu nombre (mínimo 2 caracteres).";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!values.email.trim() || !emailRegex.test(values.email.trim())) {
    errors.email = "Ingresa un correo electrónico válido.";
  }

  if (values.phone.trim() && values.phone.trim().length < 7) {
    errors.phone = "El teléfono debe tener al menos 7 dígitos.";
  }

  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = "Escribe un mensaje de al menos 10 caracteres.";
  }

  return errors;
}

// Simula / conecta validación y procesamiento en servidor
async function submitContactToServer(
  values: ContactValues
): Promise<{ ok: boolean; errorMessage?: string; fieldErrors?: FieldErrors }> {
  // Validación defensiva en el lado del servidor
  const serverErrors = validateClient(values);
  if (Object.keys(serverErrors).length > 0) {
    return {
      ok: false,
      errorMessage: "Revisa los campos marcados antes de enviar.",
      fieldErrors: serverErrors,
    };
  }

  // Reemplaza este bloque con tu Server Action o fetch('/api/contact', ...)
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  }).catch(() => null);

  if (!response) {
    return {
      ok: false,
      errorMessage: "No se pudo conectar con el servidor. Intenta de nuevo.",
    };
  }

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    return {
      ok: false,
      errorMessage:
        data?.message || "Ocurrió un error al enviar tu mensaje.",
      fieldErrors: data?.fieldErrors,
    };
  }

  return { ok: true };
}

export function ContactForm() {
  const [values, setValues] = useState<ContactValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<SubmitStatus>("idle");
  const [feedbackMessage, setFeedbackMessage] = useState<string>("");

  const handleChange = (field: keyof ContactValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (status === "success" || status === "error") {
      setStatus("idle");
      setFeedbackMessage("");
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFeedbackMessage("");

    const clientErrors = validateClient(values);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setStatus("error");
      setFeedbackMessage("Por favor corrige los campos indicados.");
      return;
    }

    setFieldErrors({});
    setStatus("submitting");

    const result = await submitContactToServer({
      name: values.name.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      message: values.message.trim(),
    });

    if (!result.ok) {
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      setStatus("error");
      setFeedbackMessage(
        result.errorMessage || "No pudimos enviar tu mensaje. Intenta más tarde."
      );
      return;
    }

    setValues(INITIAL_VALUES);
    setStatus("success");
    setFeedbackMessage(
      "¡Mensaje enviado! Gracias por escribirnos, te contactaremos pronto."
    );
  };

  const isSubmitting = status === "submitting";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {/* Nombre */}
      <div>
        <label
          htmlFor="contact-name"
          className="mb-1.5 block text-sm font-semibold text-[var(--color-light)]"
        >
          Nombre completo <span aria-hidden="true">*</span>
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          disabled={isSubmitting}
          value={values.name}
          onChange={(e) => handleChange("name", e.target.value)}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "error-name" : undefined}
          placeholder="Tu nombre"
          className="w-full rounded-xl border border-[var(--color-divider)] bg-[var(--dark-color-divider)] px-4 py-2.5 text-sm text-[var(--color-light)] placeholder-[var(--text-color)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-60"
        />
        {fieldErrors.name && (
          <p
            id="error-name"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-400"
          >
            {fieldErrors.name}
          </p>
        )}
      </div>

      {/* Correo y Teléfono */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-light)]"
          >
            Correo electrónico <span aria-hidden="true">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={isSubmitting}
            value={values.email}
            onChange={(e) => handleChange("email", e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "error-email" : undefined}
            placeholder="tu@correo.com"
            className="w-full rounded-xl border border-[var(--color-divider)] bg-[var(--dark-color-divider)] px-4 py-2.5 text-sm text-[var(--color-light)] placeholder-[var(--text-color)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.email && (
            <p
              id="error-email"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-400"
            >
              {fieldErrors.email}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-sm font-semibold text-[var(--color-light)]"
          >
            Teléfono (opcional)
          </label>
          <input
            id="contact-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            disabled={isSubmitting}
            value={values.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            aria-invalid={Boolean(fieldErrors.phone)}
            aria-describedby={fieldErrors.phone ? "error-phone" : undefined}
            placeholder="300 000 0000"
            className="w-full rounded-xl border border-[var(--color-divider)] bg-[var(--dark-color-divider)] px-4 py-2.5 text-sm text-[var(--color-light)] placeholder-[var(--text-color)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-60"
          />
          {fieldErrors.phone && (
            <p
              id="error-phone"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-400"
            >
              {fieldErrors.phone}
            </p>
          )}
        </div>
      </div>

      {/* Mensaje */}
      <div>
        <label
          htmlFor="contact-message"
          className="mb-1.5 block text-sm font-semibold text-[var(--color-light)]"
        >
          Mensaje <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          disabled={isSubmitting}
          value={values.message}
          onChange={(e) => handleChange("message", e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? "error-message" : undefined}
          placeholder="¿En qué te podemos ayudar?"
          className="w-full rounded-xl border border-[var(--color-divider)] bg-[var(--dark-color-divider)] px-4 py-2.5 text-sm text-[var(--color-light)] placeholder-[var(--text-color)] focus:border-[var(--color-primary)] focus:outline-none disabled:opacity-60"
        />
        {fieldErrors.message && (
          <p
            id="error-message"
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-400"
          >
            {fieldErrors.message}
          </p>
        )}
      </div>

      {/* Estado de éxito o error */}
      {feedbackMessage && (
        <div
          role={status === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            status === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-300"
          }`}
        >
          {feedbackMessage}
        </div>
      )}

      {/* Botón de envío */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full bg-[var(--color-primary)] px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-[var(--color-light)] transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isSubmitting ? "Enviando..." : "Enviar mensaje"}
      </button>
    </form>
  );
}