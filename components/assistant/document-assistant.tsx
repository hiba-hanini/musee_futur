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
  similarity: number;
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
    <div className="grid min-h-[680px] gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="rounded-none border border-[#E5E5E5] bg-white p-6">
        <div className="flex items-center gap-2 border-b border-[#E5E5E5] pb-4">
          <ShieldCheck className="h-4 w-4 text-[#007A7C]" />
          <span className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#007A7C] uppercase">
            Corpus vérifiable
          </span>
        </div>
        <p className="mt-4 text-sm leading-6 text-[#5A5A5A]">
          Les réponses sont construites uniquement à partir des chunks indexés
          dans Supabase. Chaque réponse citée conserve ses sources.
        </p>
        <div className="mt-6 space-y-2.5">
          <p className="font-louvre-label text-[10px] font-semibold tracking-[0.16em] text-[#707070] uppercase">
            Questions proposées
          </p>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => void submit(suggestion)}
              className="w-full cursor-pointer border border-[#E5E5E5] bg-[#F6F6F6] px-3.5 py-2.5 text-left text-xs leading-5 text-[#1A1A1A] transition-colors hover:border-black hover:bg-white"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </aside>

      <section className="flex min-h-[680px] flex-col overflow-hidden rounded-none border border-[#E5E5E5] bg-white">
        <div className="flex items-center justify-between border-b border-[#222222] bg-black px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center border border-[#333333] bg-[#1A1A1A]">
              <Bot className="h-4 w-4 text-[#FFDB7D]" />
            </div>
            <div>
              <h1 className="font-display text-lg font-medium text-white">
                Assistant documentaire
              </h1>
              <p className="text-[11px] text-[#C6C6C6]">
                Recherche augmentée sur le corpus du musée
              </p>
            </div>
          </div>
          <span className="font-louvre-label inline-flex items-center gap-1.5 rounded-full border border-[#007A7C] bg-[#007A7C]/20 px-3 py-1 text-[10px] font-semibold tracking-wider text-[#1BA39C] uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-[#1BA39C]" />
            RAG actif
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
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#E5E5E5] bg-[#F6F6F6]">
                    <Sparkles className="h-3.5 w-3.5 text-[#007A7C]" />
                  </div>
                )}
                <div
                  className={`max-w-[85%] border px-5 py-4 ${
                    message.role === "user"
                      ? "border-black bg-black text-white"
                      : "border-[#E5E5E5] bg-[#F6F6F6] text-[#1A1A1A]"
                  }`}
                >
                  <p className="text-sm leading-7">{message.content}</p>

                  {message.role === "assistant" && message.confidence && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E5E5E5] pt-3">
                      <span className="font-louvre-label text-[9px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                        Confiance
                      </span>
                      <span
                        className={`font-louvre-label rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase ${
                          message.confidence === "high"
                            ? "border-[#007A7C]/40 bg-[#EEF7F7] text-[#005F61]"
                            : message.confidence === "medium"
                              ? "border-[#C5A059]/60 bg-[#FAF4E6] text-[#7A5610]"
                              : "border-[#9B2226]/35 bg-[#FBEAEA] text-[#9B2226]"
                        }`}
                      >
                        {message.confidence}
                      </span>
                      {message.insufficientEvidence && (
                        <span className="font-louvre-label text-[10px] font-medium text-[#7A5610]">
                          Sources insuffisantes
                        </span>
                      )}
                    </div>
                  )}

                  {message.facts && message.facts.length > 0 && (
                    <div className="mt-3 border border-[#007A7C]/25 bg-[#EEF7F7] p-3.5">
                      <p className="font-louvre-label text-[9px] font-semibold tracking-wider text-[#005F61] uppercase">
                        Faits
                      </p>
                      <ul className="mt-1.5 list-disc pl-4 text-xs leading-5 text-[#1A1A1A]">
                        {message.facts.map((fact) => (
                          <li key={fact}>{fact}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {message.deductions && message.deductions.length > 0 && (
                    <div className="mt-2.5 border border-[#C5A059]/45 bg-[#FAF4E6] p-3.5">
                      <p className="font-louvre-label text-[9px] font-semibold tracking-wider text-[#7A5610] uppercase">
                        Déductions
                      </p>
                      <ul className="mt-1.5 list-disc pl-4 text-xs leading-5 text-[#1A1A1A]">
                        {message.deductions.map((deduction) => (
                          <li key={deduction}>{deduction}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-[#E5E5E5] pt-3">
                      <p className="font-louvre-label text-[9px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                        Sources utilisées
                      </p>
                      {message.sources.map((source) => (
                        <div
                          key={source.chunkId}
                          className="border border-[#E5E5E5] bg-white p-3"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-[#007A7C]">
                              {source.documentTitle}
                            </p>
                            <span className="font-mono text-[10px] text-[#5A5A5A]">
                              {Math.round(source.similarity * 100)}%
                            </span>
                          </div>
                          {source.pageReference && (
                            <p className="font-louvre-label mt-1 text-[9px] font-medium text-[#7A5610]">
                              {source.pageReference}
                            </p>
                          )}
                          <p className="mt-1.5 line-clamp-3 text-[11px] leading-5 text-[#5A5A5A]">
                            {source.excerpt}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {message.role === "user" && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-black bg-black text-white">
                    <User className="h-3.5 w-3.5" />
                  </div>
                )}
              </motion.article>
            ))}
          </AnimatePresence>

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center border border-[#E5E5E5] bg-[#F6F6F6]">
                <Sparkles className="h-3.5 w-3.5 animate-pulse text-[#007A7C]" />
              </div>
              <div className="border border-[#E5E5E5] bg-[#F6F6F6] px-4 py-3">
                <span className="text-xs text-[#5A5A5A]">Analyse du corpus…</span>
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
          className="border-t border-[#E5E5E5] bg-[#F6F6F6] p-4"
        >
          <div className="flex items-end gap-2 border border-[#C6C6C6] bg-white p-2 focus-within:border-black">
            <textarea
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
              className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-3 py-2 text-sm text-[#1A1A1A] outline-none placeholder:text-[#707070]"
            />
            <button
              type="submit"
              disabled={!question.trim() || loading}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#007A7C] text-white transition-colors hover:bg-[#005F61] disabled:cursor-not-allowed disabled:opacity-40"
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
