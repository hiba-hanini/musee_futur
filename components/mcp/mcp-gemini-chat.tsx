"use client";

import * as React from "react";
import {
  Bot,
  Check,
  Loader2,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useMcpBridge } from "@/components/mcp/mcp-bridge-provider";
import { MarkdownText } from "@/components/ui/markdown-text";

interface ChatToolBadge {
  name: string;
  args: Record<string, unknown>;
  resultPreview?: string;
}

interface PendingConfirmation {
  token: string;
  toolName: string;
  args: Record<string, unknown>;
  summary: string;
}

interface ChatItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolCalls?: ChatToolBadge[];
  pendingConfirmation?: PendingConfirmation;
  confirmationStatus?: "pending" | "confirmed" | "cancelled";
  modelUsed?: string;
  isError?: boolean;
}

const DEMO_PROMPTS = [
  "Fais-moi voyager en 2017 sur la frise",
  "Crée une exposition éphémère sur AlphaFold 2 (2020)",
  "Vérifie si une voiture volante en 2099 crée un paradoxe",
  "Cherche dans les archives du musée les expos sur l'IA",
  "Je veux tout casser dans le musée !",
];

export function McpGeminiChat() {
  const { connected } = useMcpBridge();
  const [open, setOpen] = React.useState(false);
  const [input, setInput] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatItem[]>([
    {
      id: "mcp-welcome",
      role: "assistant",
      content:
        "Bonjour. Je suis le Conservateur Gemini connecté en MCP au Musée du Futur. Les actions sensibles demandent votre confirmation explicite avant exécution.",
    },
  ]);

  const scrollEndRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, loading, open]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (trimmed.length < 2 || loading) return;

    const userMsg: ChatItem = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };

    const history = messages
      .filter((m) => m.id !== "mcp-welcome" && !m.isError)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.content.slice(0, 600),
      }));

    setInput("");
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch("/api/mcp-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history }),
      });

      const data = (await res.json()) as {
        reply?: string;
        toolCalls?: ChatToolBadge[];
        pendingConfirmation?: PendingConfirmation;
        modelUsed?: string;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              data.error || "Impossible d'obtenir une réponse du serveur MCP.",
            isError: true,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.reply || "",
          toolCalls: Array.isArray(data.toolCalls) ? data.toolCalls : [],
          pendingConfirmation: data.pendingConfirmation,
          confirmationStatus: data.pendingConfirmation ? "pending" : undefined,
          modelUsed: data.modelUsed,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Erreur réseau lors de la communication avec /api/mcp-chat.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmAction(
    messageId: string,
    pending: PendingConfirmation
  ) {
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetch("/api/mcp-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          confirmAction: { token: pending.token },
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        toolCalls?: ChatToolBadge[];
        modelUsed?: string;
        error?: string;
      };

      setMessages((prev) => [
        ...prev.map((m) =>
          m.id === messageId
            ? { ...m, confirmationStatus: "confirmed" as const }
            : m
        ),
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            res.ok && data.reply
              ? data.reply
              : data.error || "Confirmation refusée ou expirée.",
          toolCalls: Array.isArray(data.toolCalls) ? data.toolCalls : [],
          modelUsed: data.modelUsed,
          isError: !res.ok,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: "Erreur réseau lors de la confirmation de l'action.",
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleCancelAction(messageId: string) {
    setMessages((prev) => [
      ...prev.map((m) =>
        m.id === messageId
          ? { ...m, confirmationStatus: "cancelled" as const }
          : m
      ),
      {
        id: crypto.randomUUID(),
        role: "assistant",
        content: "Action sensible annulée par l'utilisateur. Aucune modification appliquée.",
      },
    ]);
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="fixed bottom-4 left-4 z-[46] sm:bottom-6 sm:left-6">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ouvrir le chatbot Gemini MCP sécurisé"
          className="inline-flex items-center gap-2.5 border border-[#79380B]/40 bg-[#FBF5D2] px-4 py-3 text-xs font-bold tracking-wide text-[#441004] shadow-lg transition-transform hover:-translate-y-1 hover:border-[#79380B] hover:bg-[#FEE39F]"
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              connected ? "bg-[#1F5C42]" : "bg-[#AD6D15]"
            }`}
            aria-hidden="true"
          />
          <Bot className="h-4 w-4 text-[#79380B]" />
          <span>Chatbot Gemini MCP</span>
          <ShieldCheck className="h-3.5 w-3.5 text-[#1F5C42]" />
        </button>
      ) : (
        <section
          aria-label="Chatbot Gemini MCP sécurisé"
          className="flex h-[min(78vh,36rem)] w-[min(92vw,26.5rem)] flex-col border-2 border-[#79380B] bg-[#FBF5D2] text-[#441004] shadow-2xl"
        >
          <header className="flex items-start justify-between gap-3 border-b border-[#79380B]/25 bg-[#FEE39F]/55 px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[#79380B]" />
                <h2 className="font-display text-lg font-semibold text-[#441004]">
                  Conservateur Gemini · MCP
                </h2>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-[0.12em] uppercase">
                <span
                  className={`inline-flex items-center gap-1 ${
                    connected ? "text-[#1F5C42]" : "text-[#9B2226]"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      connected ? "bg-[#1F5C42]" : "bg-[#9B2226]"
                    }`}
                  />
                  {connected ? "SSE connecté" : "MCP en attente"}
                </span>
                <span className="text-[#441004]/40">·</span>
                <span className="inline-flex items-center gap-1 text-[#79380B]">
                  <ShieldCheck className="h-3 w-3" />
                  Confirmation · Anti-injection
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Fermer le chatbot Gemini MCP"
              className="border border-[#79380B]/25 p-1.5 text-[#441004]/70 hover:bg-[#79380B] hover:text-[#FBF5D2]"
            >
              <X className="h-4 w-4" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {DEMO_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(prompt)}
                  className="border border-[#79380B]/25 bg-white/70 px-2.5 py-1 text-left text-[11px] font-medium text-[#79380B] transition hover:border-[#79380B] hover:bg-[#FEE39F]/50 disabled:opacity-50"
                >
                  <Sparkles className="mr-1 inline h-3 w-3 text-[#AD6D15]" />
                  {prompt}
                </button>
              ))}
            </div>

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[90%] border px-3 py-2.5 text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "border-[#79380B] bg-[#79380B] text-[#FBF5D2]"
                      : msg.isError
                        ? "border-[#9B2226]/40 bg-[#9B2226]/10 text-[#9B2226]"
                        : "border-[#79380B]/20 bg-white/80 text-[#441004]"
                  }`}
                >
                  <MarkdownText
                    content={msg.content}
                    className="[&>*+*]:mt-2"
                  />
                </div>

                {msg.pendingConfirmation && (
                  <div className="mt-2 w-[90%] border-2 border-[#AD6D15] bg-[#FEE39F]/45 p-3 text-xs">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-[0.14em] text-[#79380B] uppercase">
                      <ShieldAlert className="h-3.5 w-3.5 text-[#9B2226]" />
                      Confirmation humaine requise
                    </div>
                    <p className="mt-1 font-semibold text-[#441004]">
                      Outil : {msg.pendingConfirmation.toolName}
                    </p>
                    <p className="mt-1 text-[#441004]/80">
                      {msg.pendingConfirmation.summary}
                    </p>
                    {msg.confirmationStatus === "pending" ? (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() =>
                            void handleConfirmAction(
                              msg.id,
                              msg.pendingConfirmation!
                            )
                          }
                          className="inline-flex items-center gap-1 bg-[#1F5C42] px-3 py-1.5 text-[11px] font-bold text-[#FBF5D2] hover:bg-[#16422F] disabled:opacity-50"
                        >
                          <Check className="h-3 w-3" />
                          Confirmer l&apos;action
                        </button>
                        <button
                          type="button"
                          disabled={loading}
                          onClick={() => handleCancelAction(msg.id)}
                          className="border border-[#79380B]/30 bg-white/80 px-3 py-1.5 text-[11px] font-bold text-[#441004] hover:bg-[#9B2226] hover:text-[#FBF5D2] disabled:opacity-50"
                        >
                          Annuler
                        </button>
                      </div>
                    ) : (
                      <p className="mt-2 text-[10px] font-bold uppercase text-[#79380B]">
                        {msg.confirmationStatus === "confirmed"
                          ? "Confirmée par l'utilisateur"
                          : "Annulée par l'utilisateur"}
                      </p>
                    )}
                  </div>
                )}

                {msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="mt-1.5 flex max-w-[90%] flex-wrap gap-1">
                    {msg.toolCalls.map((tool, index) => (
                      <span
                        key={`${msg.id}-tool-${index}`}
                        className="inline-flex items-center gap-1 border border-[#1F5C42]/30 bg-[#1F5C42]/10 px-2 py-0.5 text-[10px] font-bold text-[#1F5C42]"
                      >
                        <Wrench className="h-2.5 w-2.5" />
                        {tool.name}
                      </span>
                    ))}
                  </div>
                )}

                {msg.modelUsed && (
                  <span className="mt-0.5 text-[10px] text-[#441004]/45">
                    {msg.modelUsed}
                  </span>
                )}
              </div>
            ))}

            {loading && (
              <div className="inline-flex items-center gap-2 border border-[#79380B]/20 bg-white/70 px-3 py-2 text-xs text-[#79380B]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Gemini interroge le serveur MCP...</span>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#79380B]/20 bg-white/60 p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Demandez une action MCP au musée..."
              maxLength={1000}
              className="flex-1 border border-[#79380B]/30 bg-[#FBF5D2] px-3 py-2 text-xs text-[#441004] placeholder:text-[#441004]/45 focus:border-[#79380B] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || input.trim().length < 2}
              aria-label="Envoyer"
              className="inline-flex h-8 w-8 items-center justify-center bg-[#79380B] text-[#FBF5D2] transition hover:bg-[#441004] disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
