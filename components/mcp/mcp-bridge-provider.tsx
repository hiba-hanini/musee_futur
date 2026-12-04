"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Clock,
  Sparkles,
  X,
} from "lucide-react";
import {
  getMcpEphemeralUrl,
  getMcpSseUrl,
  MCP_EPHEMERAL_STORAGE_KEY,
  type McpExposition,
  type McpParadoxePayload,
  type McpSseEvent,
} from "@/lib/mcp-events";

interface ToastMessage {
  id: string;
  kind: "travel" | "exhibition";
  title: string;
  subtitle?: string;
  actionHref?: string;
  actionLabel?: string;
}

interface McpBridgeContextValue {
  connected: boolean;
  activeTravelYear: number | null;
  ephemeralExhibitions: McpExposition[];
  removeEphemeralExhibition: (id: string) => void;
  clearEphemeralExhibitions: () => void;
}

const McpBridgeContext = React.createContext<McpBridgeContextValue>({
  connected: false,
  activeTravelYear: null,
  ephemeralExhibitions: [],
  removeEphemeralExhibition: () => {},
  clearEphemeralExhibitions: () => {},
});

export function useMcpBridge() {
  return React.useContext(McpBridgeContext);
}

function readStoredEphemeral(): McpExposition[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(MCP_EPHEMERAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as McpExposition[]) : [];
  } catch {
    return [];
  }
}

function writeStoredEphemeral(items: McpExposition[]) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      MCP_EPHEMERAL_STORAGE_KEY,
      JSON.stringify(items)
    );
  } catch {
    // Ignore storage quota errors
  }
}

function mergeExpositions(
  incoming: McpExposition[],
  existing: McpExposition[]
): McpExposition[] {
  const seen = new Set<string>();
  const merged: McpExposition[] = [];
  for (const item of [...incoming, ...existing]) {
    if (!item?.id || seen.has(item.id)) continue;
    seen.add(item.id);
    merged.push(item);
  }
  return merged.slice(0, 20);
}

function scrollToTimelineYear(year: number): boolean {
  if (typeof document === "undefined") return false;
  const directTarget = document.querySelector(`#annee-${year}`);
  if (directTarget) {
    directTarget.scrollIntoView({ behavior: "smooth", block: "center" });
    return true;
  }

  const articles = Array.from(
    document.querySelectorAll<HTMLElement>("[data-year-start][data-year-end]")
  );
  const rangeMatch = articles.find((el) => {
    const start = Number(el.dataset.yearStart);
    const end = Number(el.dataset.yearEnd);
    return Number.isFinite(start) && Number.isFinite(end) && year >= start && year <= end;
  });

  if (rangeMatch) {
    rangeMatch.scrollIntoView({ behavior: "smooth", block: "center" });
    return true;
  }

  return false;
}

export function McpBridgeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = React.useRef(pathname);

  React.useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  const [connected, setConnected] = React.useState(false);
  const [activeTravelYear, setActiveTravelYear] = React.useState<number | null>(
    null
  );
  const [ephemeralExhibitions, setEphemeralExhibitions] = React.useState<
    McpExposition[]
  >([]);
  const [toasts, setToasts] = React.useState<ToastMessage[]>([]);
  const [paradoxAlert, setParadoxAlert] =
    React.useState<McpParadoxePayload | null>(null);

  const afficherToast = React.useCallback(
    (toast: Omit<ToastMessage, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 7500);
    },
    []
  );

  const removeEphemeralExhibition = React.useCallback((id: string) => {
    setEphemeralExhibitions((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeStoredEphemeral(next);
      return next;
    });
  }, []);

  const clearEphemeralExhibitions = React.useCallback(() => {
    setEphemeralExhibitions([]);
    writeStoredEphemeral([]);
  }, []);

  // Hydratation sessionStorage + synchronisation initiale avec GET /ephemeral
  React.useEffect(() => {
    let active = true;

    async function hydrateEphemeral() {
      const stored = readStoredEphemeral();
      if (stored.length > 0 && active) {
        setEphemeralExhibitions((prev) => mergeExpositions(stored, prev));
      }

      try {
        const res = await fetch(getMcpEphemeralUrl(), {
          signal: AbortSignal.timeout(1500),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { exhibitions?: McpExposition[] };
        if (Array.isArray(data.exhibitions) && data.exhibitions.length > 0 && active) {
          setEphemeralExhibitions((prev) => {
            const next = mergeExpositions(data.exhibitions ?? [], prev);
            writeStoredEphemeral(next);
            return next;
          });
        }
      } catch {
        // Serveur MCP hors ligne : aucun impact sur la navigation normale
      }
    }

    void hydrateEphemeral();
    return () => {
      active = false;
    };
  }, []);

  // Connexion SSE vers le serveur MCP (http://localhost:3001/events par défaut)
  React.useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") {
      return;
    }

    const sseUrl = getMcpSseUrl();
    const eventSource = new EventSource(sseUrl);

    eventSource.onopen = () => {
      setConnected(true);
    };

    eventSource.onerror = () => {
      setConnected(false);
    };

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data) as McpSseEvent;

        if (parsed.evenement === "VOYAGE_TEMPOREL") {
          const { annee, resultats } = parsed.payload;
          setActiveTravelYear(annee);
          afficherToast({
            kind: "travel",
            title: `IA Conservateur : Voyage en ${annee} activé`,
            subtitle:
              resultats.length > 0
                ? `${resultats.length} repère${resultats.length > 1 ? "s" : ""} trouvé${resultats.length > 1 ? "s" : ""} pour ${annee}.`
                : `Positionnement sur la frise autour de ${annee}.`,
            actionHref: `/timeline?annee=${annee}#annee-${annee}`,
            actionLabel: "Voir la frise",
          });

          if (pathnameRef.current === "/timeline") {
            window.setTimeout(() => {
              scrollToTimelineYear(annee);
            }, 60);
          } else {
            router.push(`/timeline?annee=${annee}#annee-${annee}`);
          }
          return;
        }

        if (parsed.evenement === "NOUVELLE_EXPOSITION_IA") {
          const expo = parsed.payload;
          setEphemeralExhibitions((prev) => {
            const next = mergeExpositions([expo], prev);
            writeStoredEphemeral(next);
            return next;
          });

          afficherToast({
            kind: "exhibition",
            title: `Nouvelle exposition IA : ${expo.exposition}`,
            subtitle: `${expo.thematique} · ${expo.annee} (Éphémère IA)`,
            actionHref: "/exhibitions#mcp-ephemeral-exhibitions",
            actionLabel: "Ouvrir les expositions",
          });
          return;
        }

        if (parsed.evenement === "ALERTE_PARADOXE_TEMPOREL") {
          setParadoxAlert({
            nomInnovation: parsed.payload.nomInnovation,
            anneeProposee: parsed.payload.anneeProposee,
            raisons: Array.isArray(parsed.payload.raisons)
              ? parsed.payload.raisons
              : [],
          });
          return;
        }

        if (parsed.evenement === "MODE_CASSE_MUSEE") {
          afficherToast({
            kind: "exhibition",
            title: "Conservateur IA : Casse-Musée activé !",
            subtitle: parsed.payload.messageConservateur,
          });
          window.dispatchEvent(new CustomEvent("casse-musee:open"));
        }
      } catch {
        // Ignorer les messages non JSON (ex: commentaires heartbeat)
      }
    };

    return () => {
      eventSource.close();
      setConnected(false);
    };
  }, [afficherToast, router]);

  const contextValue = React.useMemo<McpBridgeContextValue>(
    () => ({
      connected,
      activeTravelYear,
      ephemeralExhibitions,
      removeEphemeralExhibition,
      clearEphemeralExhibitions,
    }),
    [
      connected,
      activeTravelYear,
      ephemeralExhibitions,
      removeEphemeralExhibition,
      clearEphemeralExhibitions,
    ]
  );

  return (
    <McpBridgeContext.Provider value={contextValue}>
      {paradoxAlert && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed top-20 left-1/2 z-50 w-[min(92vw,46rem)] -translate-x-1/2 border-2 border-[#9B2226] bg-[#FBF5D2] p-4 shadow-2xl animate-pulse"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center bg-[#9B2226] text-[#FBF5D2]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold tracking-[0.2em] text-[#9B2226] uppercase">
                  Alerte Paradoxe Temporel · MCP
                </p>
                <p className="font-display mt-0.5 text-xl font-semibold text-[#441004]">
                  {paradoxAlert.nomInnovation}
                  {typeof paradoxAlert.anneeProposee === "number"
                    ? ` (${paradoxAlert.anneeProposee})`
                    : ""}
                </p>
                {paradoxAlert.raisons.length > 0 && (
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#441004]/85">
                    {paradoxAlert.raisons.map((raison, index) => (
                      <li key={index}>{raison}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setParadoxAlert(null)}
              aria-label="Fermer l'alerte paradoxe"
              className="border border-[#9B2226]/30 p-1.5 text-[#9B2226] transition hover:bg-[#9B2226] hover:text-[#FBF5D2]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {children}

      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex w-[min(92vw,24rem)] flex-col gap-3"
        >
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="border border-[#79380B]/35 bg-[#FBF5D2] p-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center bg-[#79380B] text-[#FBF5D2]">
                    {toast.kind === "travel" ? (
                      <Clock className="h-3.5 w-3.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#441004]">
                      {toast.title}
                    </p>
                    {toast.subtitle && (
                      <p className="mt-0.5 text-xs text-[#441004]/70">
                        {toast.subtitle}
                      </p>
                    )}
                    {toast.actionHref && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            toast.actionHref ===
                              "/exhibitions#mcp-ephemeral-exhibitions" &&
                            pathnameRef.current === "/exhibitions"
                          ) {
                            document
                              .querySelector("#mcp-ephemeral-exhibitions")
                              ?.scrollIntoView({ behavior: "smooth" });
                          } else if (toast.actionHref) {
                            router.push(toast.actionHref);
                          }
                        }}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#79380B] underline-offset-2 hover:underline"
                      >
                        {toast.actionLabel || "Voir"}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setToasts((prev) => prev.filter((item) => item.id !== toast.id))
                  }
                  aria-label="Fermer la notification"
                  className="text-[#441004]/50 hover:text-[#441004]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </McpBridgeContext.Provider>
  );
}
