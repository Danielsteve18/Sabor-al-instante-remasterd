"use client";

import { useMemo, useState, useTransition } from "react";
import type { EstadoMensaje, MensajeContacto } from "@/lib/contact/admin";
import { EmptyState } from "@/components/ui/EmptyState";

type FilterStatus = "todos" | EstadoMensaje;

function formatDate(isoDate: string) {
  try {
    return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function MessagesInbox({
  initialMessages,
  initialFilter,
}: {
  initialMessages: MensajeContacto[];
  initialFilter: FilterStatus;
}) {
  const [messages, setMessages] = useState<MensajeContacto[]>(initialMessages);
  const [filter, setFilter] = useState<FilterStatus>(initialFilter);
  const [selectedId, setSelectedId] = useState<number | null>(initialMessages[0]?.id ?? null);
  const [pendingId, setPendingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [, startTransition] = useTransition();

  const filteredMessages = useMemo(
    () => (filter === "todos" ? messages : messages.filter((msg) => msg.status === filter)),
    [messages, filter],
  );

  const selectedMessage = useMemo(
    () => filteredMessages.find((msg) => msg.id === selectedId) ?? filteredMessages[0] ?? null,
    [filteredMessages, selectedId],
  );

  const counts = useMemo(
    () => ({
      todos: messages.length,
      nuevo: messages.filter((m) => m.status === "nuevo").length,
      atendido: messages.filter((m) => m.status === "atendido").length,
    }),
    [messages],
  );

  function marcarAtendido(id: number) {
    setPendingId(id);
    setFeedback(null);
    startTransition(async () => {
      try {
        const res = await fetch(`/api/admin/mensajes/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "atendido" }),
        });
        const json = (await res.json()) as { ok?: boolean; mensaje?: MensajeContacto; error?: string };
        if (!res.ok || !json.ok || !json.mensaje) {
          setFeedback({ type: "error", text: json.error ?? "No se pudo actualizar el estado del mensaje." });
          return;
        }
        setMessages((prev) => prev.map((msg) => (msg.id === id ? json.mensaje! : msg)));
        setFeedback({ type: "success", text: "Consulta marcada como atendida." });
      } catch {
        setFeedback({ type: "error", text: "No se pudo actualizar el estado del mensaje." });
      } finally {
        setPendingId(null);
      }
    });
  }

  return (
    <div className="space-y-6">
      <div role="tablist" aria-label="Filtrar consultas por estado" className="flex flex-wrap gap-2">
        {([
          { key: "todos", label: `Todos (${counts.todos})` },
          { key: "nuevo", label: `Nuevos (${counts.nuevo})` },
          { key: "atendido", label: `Atendidos (${counts.atendido})` },
        ] as const).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              aria-selected={active}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div role={feedback.type === "error" ? "alert" : "status"} aria-live="polite" className={`rounded-md border p-3 text-sm ${feedback.type === "success" ? "border-emerald-500/40 text-emerald-700" : "border-destructive text-destructive"}`}>
          {feedback.text}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <section aria-label="Listado de consultas" className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-card-foreground">Consultas recibidas</h2>
            <p className="text-xs text-muted-foreground">{filteredMessages.length} {filteredMessages.length === 1 ? "resultado" : "resultados"}</p>
          </div>

          {filteredMessages.length === 0 ? (
            <div className="p-4">
              <EmptyState tone="light" title="Sin consultas">
                No hay consultas para este filtro.
              </EmptyState>
            </div>
          ) : (
            <ul className="max-h-[560px] divide-y divide-border overflow-y-auto">
              {filteredMessages.map((msg) => {
                const active = selectedMessage?.id === msg.id;
                return (
                  <li key={msg.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(msg.id)}
                      className={`flex w-full flex-col gap-2 px-4 py-4 text-left transition hover:bg-muted/40 ${active ? "bg-muted/50" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-card-foreground">{msg.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{msg.email}</p>
                        </div>
                        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${msg.status === "nuevo" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                          {msg.status === "nuevo" ? "Nuevo" : "Atendido"}
                        </span>
                      </div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{msg.message}</p>
                      <time className="text-[11px] text-muted-foreground" dateTime={msg.created_at}>{formatDate(msg.created_at)}</time>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-label="Detalle de la consulta" className="rounded-lg border border-border bg-card p-5">
          {!selectedMessage ? (
            <div className="flex min-h-[220px] items-center justify-center text-sm text-muted-foreground">Selecciona una consulta para ver el detalle.</div>
          ) : (
            <article className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Consulta #{selectedMessage.id}</p>
                  <h2 className="mt-1 text-lg font-bold text-card-foreground">{selectedMessage.name}</h2>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${selectedMessage.status === "nuevo" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground"}`}>
                  {selectedMessage.status === "nuevo" ? "Nuevo" : "Atendido"}
                </span>
              </div>

              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Correo</dt>
                  <dd className="mt-1 break-words text-card-foreground"><a href={`mailto:${selectedMessage.email}`} className="underline underline-offset-2 hover:text-primary">{selectedMessage.email}</a></dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Fecha de llegada</dt>
                  <dd className="mt-1 text-card-foreground"><time dateTime={selectedMessage.created_at}>{formatDate(selectedMessage.created_at)}</time></dd>
                </div>
                {selectedMessage.attended_at && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Atendido</dt>
                    <dd className="mt-1 text-card-foreground"><time dateTime={selectedMessage.attended_at}>{formatDate(selectedMessage.attended_at)}</time></dd>
                  </div>
                )}
              </dl>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mensaje</p>
                <p className="mt-2 whitespace-pre-wrap rounded-md bg-muted/40 p-4 text-sm leading-relaxed text-card-foreground">{selectedMessage.message}</p>
              </div>

              <div className="border-t border-border pt-4">
                {selectedMessage.status === "nuevo" ? (
                  <button
                    type="button"
                    onClick={() => marcarAtendido(selectedMessage.id)}
                    disabled={pendingId === selectedMessage.id}
                    className="rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {pendingId === selectedMessage.id ? "Guardando..." : "Marcar como atendido"}
                  </button>
                ) : (
                  <p className="text-sm text-muted-foreground">Esta consulta ya fue marcada como atendida.</p>
                )}
              </div>
            </article>
          )}
        </section>
      </div>
    </div>
  );
}
