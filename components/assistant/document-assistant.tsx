"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, ShieldCheck, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { isRealityLabel, type RealityLabel } from "@/lib/museum/reality";

interface ChatSource {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  excerpt: string;
  realityLabel: RealityLabel;
  pageReference?: string;
  similarity?: number;
}

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  sources?: ChatSource[];
  confidence?: "low" | "medium" | "high";
  insufficientEvidence?: boolean;
  facts?: string[];
  deductions?: string[];
  realityLabels?: RealityLabel[];
}

const suggestions = [
  "Quelles expositions sont actuellement disponibles ?",
  "Comment imagine-t-on les villes en 2040 ?",
  "Compare les évolutions technologiques entre 2026 et 2046.",
  "Quelles œuvres abordent la transition écologique ?",
];

export function DocumentAssistant() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Bonjour. Je suis l’assistant documentaire du Musée du Futur. Vous pouvez m’interroger sur les expositions, les œuvres et les archives disponibles.",
    },
  ]);
  const [question, setQuestion] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading]);

  async function submit(value: string) {
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    setQuestion("");
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content: trimmed },
    ]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Réponse indisponible.");
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer,
          sources: data.sources ?? [],
          confidence: data.confidence,
          insufficientEvidence: data.insufficientEvidence,
          facts: data.facts,
          deductions: data.deductions,
          realityLabels: Array.isArray(data.realityLabels)
            ? data.realityLabels.filter(isRealityLabel)
            : [],
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Une erreur est survenue lors de la consultation des sources.",
          confidence: "low",
          insufficientEvidence: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#79380B]/20 pb-7 md:flex-row md:items-end">
        <div>
          <p className="text-[10px] font-bold tracking-[0.24em] text-[#AD6D15] uppercase">
            Recherche augmentée
          </p>
          <h1 className="font-display mt-2 text-4xl font-medium sm:text-6xl">
            Assistant documentaire
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 border border-[#79380B]/20 px-3 py-2 text-xs text-[#79380B]">
          <ShieldCheck className="h-4 w-4" />
          Réponses fondées sur le corpus
        </div>
      </div>

      <div className="grid min-h-[620px] gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside>
          <p className="text-[10px] font-bold tracking-[0.18em] text-[#79380B] uppercase">
            Questions proposées
          </p>
          <div className="mt-4 space-y-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => void submit(suggestion)}
                disabled={loading}
                className="w-full border border-[#79380B]/15 bg-white/45 px-4 py-3.5 text-left text-sm leading-6 text-[#441004]/75 transition-colors hover:border-[#79380B]/45 hover:bg-[#FEE39F]/35 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {suggestion}
              </button>
            ))}
          </div>
          <p className="mt-6 text-xs leading-6 text-[#441004]/55">
            Les références documentaires sont distinctes des analyses et
            déductions formulées par l’assistant.
          </p>
        </aside>

        <section className="flex min-h-[620px] flex-col border border-[#79380B]/20 bg-white/55">
          <header className="flex items-center gap-3 border-b border-[#79380B]/15 px-5 py-4 sm:px-6">
            <div className="flex h-9 w-9 items-center justify-center bg-[#441004] text-[#FEE39F]">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold">Conversation</p>
              <p className="text-[11px] text-[#441004]/55">
                Archives indexées du musée
              </p>
            </div>
          </header>

          <div className="flex-1 space-y-6 overflow-y-auto px-5 py-7 sm:px-8">
            <AnimatePresence initial={false}>
              {messages.map((message) => (
                <motion.article
                  key={message.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
                >
                  {message.role === "assistant" && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center bg-[#FEE39F] text-[#79380B]">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <div
                    className={`min-w-0 max-w-[88%] border px-4 py-4 sm:max-w-[78%] ${
                      message.role === "user"
                        ? "border-[#79380B] bg-[#79380B] text-[#FBF5D2]"
                        : "border-[#79380B]/12 bg-[#FBF5D2]/70 text-[#441004]"
                    }`}
                  >
                    {message.realityLabels && message.realityLabels.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-1.5">
                        {message.realityLabels.map((label) => (
                          <Badge
                            key={label}
                            variant={
                              label === "Réel"
                                ? "emerald"
                                : label === "Fiction 2046"
                                  ? "amber"
                                  : "slate"
                            }
                          >
                            {label}
                          </Badge>
                        ))}
                      </div>
                    )}
                    <p className="break-words text-sm leading-7">{message.content}</p>

                    {message.role === "assistant" && message.confidence && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#79380B]/12 pt-3">
                        <span className="text-[9px] font-bold tracking-[0.14em] text-[#79380B]/65 uppercase">
                          Confiance
                        </span>
                        <span className="border border-[#AD6D15]/35 px-2 py-1 text-[9px] font-bold text-[#79380B] uppercase">
                          {message.confidence === "high"
                            ? "Élevée"
                            : message.confidence === "medium"
                              ? "Moyenne"
                              : "Faible"}
                        </span>
                        {message.insufficientEvidence && (
                          <span className="text-[10px] text-[#79380B]">
                            Sources insuffisantes
                          </span>
                        )}
                      </div>
                    )}

                    {message.facts && message.facts.length > 0 && (
                      <div className="mt-3 border-l-2 border-[#EFBB55] pl-3">
                        <p className="text-[9px] font-bold tracking-[0.14em] text-[#79380B] uppercase">
                          Faits documentés
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5">
                          {message.facts.map((fact) => (
                            <li key={fact}>{fact}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {message.deductions && message.deductions.length > 0 && (
                      <div className="mt-3 border-l-2 border-[#AD6D15]/50 pl-3">
                        <p className="text-[9px] font-bold tracking-[0.14em] text-[#79380B] uppercase">
                          Déductions
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5">
                          {message.deductions.map((deduction) => (
                            <li key={deduction}>{deduction}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-4 border-t border-[#79380B]/12 pt-4">
                        <p className="text-[9px] font-bold tracking-[0.14em] text-[#79380B] uppercase">
                          Sources documentaires
                        </p>
                        <div className="mt-2 space-y-2">
                          {message.sources.map((source) => (
                            <details
                              key={source.chunkId}
                              className="border border-[#79380B]/12 bg-white/50 px-3 py-2"
                            >
                              <summary className="flex cursor-pointer flex-wrap items-center gap-2 text-xs font-semibold text-[#79380B]">
                                <span>
                                  {source.documentTitle}
                                  {source.pageReference
                                    ? ` · ${source.pageReference}`
                                    : ""}
                                </span>
                                <Badge
                                  variant={
                                    source.realityLabel === "Réel"
                                      ? "emerald"
                                      : source.realityLabel === "Fiction 2046"
                                        ? "amber"
                                        : "slate"
                                  }
                                >
                                  {source.realityLabel}
                                </Badge>
                              </summary>
                              <p className="mt-2 text-xs leading-5 text-[#441004]/65">
                                {source.excerpt}
                              </p>
                            </details>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>

            {loading && (
              <div className="flex items-center gap-3 text-xs text-[#79380B]">
                <span className="h-2 w-2 animate-pulse bg-[#EFBB55]" />
                Consultation du corpus documentaire…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit(question);
            }}
            className="flex gap-2 border-t border-[#79380B]/15 p-4 sm:p-5"
          >
            <label htmlFor="museum-question" className="sr-only">
              Votre question
            </label>
            <input
              id="museum-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              maxLength={2000}
              placeholder="Poser une question au musée…"
              className="h-12 min-w-0 flex-1 border border-[#79380B]/20 bg-[#FBF5D2]/60 px-4 text-sm text-[#441004] outline-none placeholder:text-[#441004]/40 focus:border-[#79380B]"
            />
            <button
              type="submit"
              disabled={loading || !question.trim()}
              aria-label="Envoyer la question"
              className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#79380B] text-[#FBF5D2] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
