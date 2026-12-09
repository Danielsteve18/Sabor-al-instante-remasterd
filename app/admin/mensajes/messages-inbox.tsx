"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: "nuevo" | "atendido";
  created_at: string;
}

type FilterStatus = "todos" | "nuevo" | "atendido";

export function MessagesInbox({
  initialMessages,
}: {
  initialMessages: ContactMessage[];
}) {
  const [messages, setMessages] = useState<ContactMessage[]>(initialMessages);
  const [filter, setFilter] = useState<FilterStatus>("todos");
  const [selectedId, setSelectedId] = useState<string | null>(
    initialMessages[0]?.id ?? null
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredMessages = useMemo(() => {
    if (filter === "todos") return messages;
    return messages.filter((msg) => msg.status === filter);
  }, [messages, filter]);

  const selectedMessage = useMemo(
    () =>
      filteredMessages.find((msg) => msg.id === selectedId) ??
      filteredMessages[0] ??
      null,
    [filteredMessages, selectedId]
  );

  const counts = useMemo(
    () => ({
      todos: messages.length,
      nuevo: messages.filter((m) => m.status === "nuevo").length,
      atendido: messages.filter((m) => m.status === "atendido").length,
    }),
    [messages]
  );

  const handleMarkAsAttended = async (id: string) => {
    setUpdatingId(id);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("contact_messages")
      .update({ status: "atendido" })
      .eq("id", id);

    setUpdatingId(null);

    if (error) {
      setFeedback({
        type: "error",
        text: "No se pudo actualizar el estado del mensaje. Intenta nuevamente.",
      });
      return;
    }

    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, status: "atendido" } : msg))
    );
    setFeedback({
      type: "success",
      text: "Consulta marcada como atendida.",
    });
  };

  const formatDate = (isoDate: string) => {
    try {
      return new Intl.DateTimeFormat("es-CO", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(isoDate));
    } catch {
      return isoDate;
    }
  };

  return (
    <div className="space-y-6">
      {/* Filtros por estado */}
      <div
        role="tablist"
        aria-label="Filtrar consultas por estado"
        className="flex flex-wrap gap-2"
      >
        {(
          [
            { key: "todos", label: `Todos (${counts.todos})` },
            { key: "nuevo", label: `Nuevos (${counts.nuevo})` },
            { key: "atendido", label: `Atendidos (${counts.atendido})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(tab.key);
                setFeedback(null);
              }}
              className={`rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                active
                  ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-light)]"
                  : "border-[var(--color-divider)] bg-[var(--color-secondary)] text-[var(--text-color)] hover:border-[var(--color-primary)] hover:text-[var(--color-light)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live="polite"
          className={`rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              : "border-red-500/40 bg-red-500/10 text-red-300"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {filteredMessages.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-secondary)] p-8 text-center text-sm text-[var(--text-color)]">
          No hay consultas registradas en esta categoría.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 1. Listado de consultas */}
          <section
            aria-label="Listado de consultas"
            className="space-y-3 lg:col-span-5"
          >
            {filteredMessages.map((item) => {
              const isSelected = selectedMessage?.id === item.id;
              const isNew = item.status === "nuevo";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(item.id);
                    setFeedback(null);
                  }}
                  aria-current={isSelected ? "true" : undefined}
                  className={`w-full rounded-[16px] border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-[var(--color-primary)] bg-[var(--color-secondary)]"
                      : "border-[var(--color-divider)] bg-[var(--color-secondary)]/70 hover:border-[var(--color-primary)]/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-bold text-[var(--color-light)]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[var(--text-color)]">
                        {item.email}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        isNew
                          ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {isNew ? "Nuevo" : "Atendido"}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs text-[var(--text-color)]">
                    {item.message}
                  </p>

                  <p className="mt-3 text-[11px] text-[var(--text-color)]/80">
                    {formatDate(item.created_at)}
                  </p>
                </button>
              );
            })}
          </section>

          {/* 2. Detalle del mensaje completo + 3. Acción de cambio de estado */}
          <section
            aria-label="Detalle de la consulta"
            className="rounded-[20px] border border-[var(--color-divider)] bg-[var(--color-secondary)] p-6 lg:col-span-7"
          >
            {selectedMessage && (
              <div className="flex h-full flex-col justify-between gap-6">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-divider)] pb-4">
                    <div>
                      <h2 className="text-xl font-extrabold text-[var(--color-light)]">
                        {selectedMessage.name}
                      </h2>
                      <p className="mt-1 text-xs text-[var(--text-color)]">
                        Recibido el {formatDate(selectedMessage.created_at)}
                      </p>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                        selectedMessage.status === "nuevo"
                          ? "bg-[var(--color-primary)]/20 text-[var(--color-primary)]"
                          : "bg-emerald-500/15 text-emerald-300"
                      }`}
                    >
                      {selectedMessage.status === "nuevo" ? "Nuevo" : "Atendido"}
                    </span>
                  </div>

                  {/* Datos del remitente */}
                  <dl className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[var(--color-divider)] bg-[var(--dark-color-divider)] p-4 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs uppercase text-[var(--text-color)]">
                        Correo electrónico
                      </dt>
                      <dd className="mt-0.5 font-medium text-[var(--color-light)]">
                        <a
                          href={`mailto:${selectedMessage.email}`}
                          className="underline-offset-4 hover:text-[var(--color-primary)] hover:underline"
                        >
                          {selectedMessage.email}
                        </a>
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs uppercase text-[var(--text-color)]">
                        Teléfono
                      </dt>
                      <dd className="mt-0.5 font-medium text-[var(--color-light)]">
                        {selectedMessage.phone || "No registrado"}
                      </dd>
                    </div>
                  </dl>

                  {/* Mensaje completo */}
                  <div className="mt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-color)]">
                      Mensaje completo
                    </h3>
                    <div className="mt-2 whitespace-pre-wrap rounded-xl border border-[var(--color-divider)] bg-[var(--dark-color-divider)] p-4 text-sm leading-relaxed text-[var(--color-light)]">
                      {selectedMessage.message}
                    </div>
                  </div>
                </div>

                {/* Botón para marcar como atendido */}
                <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--color-divider)] pt-4">
                  {selectedMessage.status === "nuevo" ? (
                    <button
                      type="button"
                      disabled={updatingId === selectedMessage.id}
                      onClick={() => handleMarkAsAttended(selectedMessage.id)}
                      className="rounded-full bg-[var(--color-primary)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[var(--color-light)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingId === selectedMessage.id
                        ? "Actualizando..."
                        : "Marcar como atendido"}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-emerald-300">
                      Esta consulta ya fue marcada como atendida.
                    </span>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}