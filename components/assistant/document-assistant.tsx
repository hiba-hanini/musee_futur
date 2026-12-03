"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, ShieldCheck, Sparkles, User } from "lucide-react";

interface ChatSource {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  excerpt: string;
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
}

const suggestions = [
  "Comment imagine-t-on les villes en 2040 ?",
  "Quelles sont les innovations majeures présentées dans le musée ?",
  "Compare les évolutions technologiques entre 2026 et 2046.",
  "Quelles expositions abordent la transition écologique ?",
  "Que sait-on de l'avenir de l'intelligence artificielle ?",
];

export function DocumentAssistant() {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Bonjour. Je suis l'intelligence documentaire du Musée du Futur. Interrogez-moi sur les expositions, les œuvres ou les archives disponibles.",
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
    <div className="grid min-h-[680px] min-w-0 gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/55 p-5">
        <div className="flex items-center gap-2 border-b border-white/8 pb-4">
          <ShieldCheck className="h-4 w-4 text-cyan-300" />
          <span className="font-mono text-[10px] tracking-[0.18em] text-cyan-200 uppercase">
            Corpus vérifiable
          </span>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-400">
          Les réponses sont construites uniquement à partir des chunks indexés
          dans Supabase. Chaque réponse citée conserve ses sources.
        </p>
        <div className="mt-6 space-y-2">
          <p className="font-mono text-[10px] tracking-[0.16em] text-slate-500 uppercase">
            Questions proposées
          </p>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => void submit(suggestion)}
              className="w-full rounded-xl border border-white/8 bg-white/[0.025] px-3 py-2.5 text-left text-xs leading-5 text-slate-300 transition-colors hover:border-cyan-400/30 hover:text-cyan-100"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </aside>

      <section className="flex min-h-[680px] min-w-0 flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-[#050a18]/85">
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10">
              <Bot className="h-4 w-4 text-cyan-300" />
            </div>
            <div>
              <h1 className="font-display text-sm font-semibold text-white">
                Assistant documentaire
              </h1>
              <p className="text-[11px] text-slate-400">Recherche augmentée dans le corpus du musée</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-2.5 py-1 font-mono text-[9px] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Assistant prêt
          </span>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-6">
          <AnimatePresence initial={false}>
            {messages.map((message) => (
              <motion.article
                key={message.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
              >
                {message.role === "assistant" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10">
                    <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  </div>
                )}
                <div
                  className={`min-w-0 max-w-[85%] rounded-2xl border px-4 py-3 ${
                    message.role === "user"
                      ? "border-violet-400/25 bg-violet-500/12 text-violet-50"
                      : "border-white/8 bg-white/[0.035] text-slate-200"
                  }`}
                >
                  <p className="break-words text-sm leading-7">{message.content}</p>

                  {message.role === "assistant" && message.confidence && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/8 pt-3">
                      <span className="font-mono text-[9px] tracking-wider text-slate-500 uppercase">
                        Confiance
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase ${
                          message.confidence === "high"
                            ? "border-emerald-400/30 text-emerald-300"
                            : message.confidence === "medium"
                              ? "border-cyan-400/30 text-cyan-300"
                              : "border-rose-400/30 text-rose-300"
                        }`}
                      >
                        {{
                          high: "Élevée",
                          medium: "Moyenne",
                          low: "Faible",
                        }[message.confidence]}
                      </span>
                      {message.insufficientEvidence && (
                        <span className="text-[10px] text-amber-300">
                          Sources insuffisantes
                        </span>
                      )}
                    </div>
                  )}

                  {message.facts && message.facts.length > 0 && (
                    <div className="mt-3 rounded-xl border border-cyan-400/15 bg-cyan-400/[0.04] p-3">
                      <p className="font-mono text-[9px] text-cyan-300 uppercase">Faits</p>
                      <ul className="mt-1 list-disc pl-4 text-xs leading-5 text-slate-300">
                        {message.facts.map((fact) => <li key={fact}>{fact}</li>)}
                      </ul>
                    </div>
                  )}

                  {message.deductions && message.deductions.length > 0 && (
                    <div className="mt-2 rounded-xl border border-violet-400/15 bg-violet-400/[0.04] p-3">
                      <p className="font-mono text-[9px] text-violet-300 uppercase">Déductions</p>
                      <ul className="mt-1 list-disc pl-4 text-xs leading-5 text-slate-300">
                        {message.deductions.map((deduction) => <li key={deduction}>{deduction}</li>)}
                      </ul>
                    </div>
                  )}

                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-white/8 pt-3">
                      <p className="font-mono text-[9px] tracking-wider text-slate-500 uppercase">
                        Sources utilisées
                      </p>
                      {message.sources.map((source) => (
                        <div
                          key={source.chunkId}
                          className="rounded-xl border border-white/8 bg-slate-950/55 p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="break-words text-xs font-medium text-cyan-200">
                              {source.documentTitle}
                            </p>
                            {source.similarity !== undefined && (
                              <span className="shrink-0 font-mono text-[9px] text-slate-300">
                                Pertinence {Math.round(source.similarity * 100)} %
                              </span>
                            )}
                          </div>
                          {source.pageReference && (
                            <p className="mt-1 font-mono text-[9px] text-violet-300">
                              {source.pageReference}
                            </p>
                          )}
                          <p className="mt-2 line-clamp-3 text-[11px] leading-5 text-slate-400">
                            {source.excerpt}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-violet-400/25 bg-violet-500/10">
                    <User className="h-3.5 w-3.5 text-violet-300" />
                  </div>
                )}
              </motion.article>
            ))}
          </AnimatePresence>

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-cyan-400/25 bg-cyan-400/10">
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-cyan-300" />
              </div>
              <div className="rounded-2xl border border-white/8 bg-white/[0.035] px-4 py-3">
                <span className="text-xs text-slate-400">Analyse du corpus…</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            void submit(question);
          }}
          className="border-t border-white/8 p-4"
        >
          <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-slate-950/75 p-2 focus-within:border-cyan-400/35">
            <label htmlFor="assistant-question" className="sr-only">
              Votre question au musée
            </label>
            <textarea
              id="assistant-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void submit(question);
                }
              }}
              rows={1}
              maxLength={2000}
              placeholder="Interroger les connaissances du musée…"
              className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-slate-600"
            />
            <button
              type="submit"
              disabled={!question.trim() || loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-300 text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Envoyer"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
