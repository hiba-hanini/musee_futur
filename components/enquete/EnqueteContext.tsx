"use client";

/* ==========================================================================
   ENQUÊTE TEMPORELLE — moteur (défi « incohérences »)
   Le voyageur revenu de 2046 a abîmé la chronologie en rentrant : 6 détails
   du site ne sont plus à leur place. Le visiteur prend la loupe, relève les
   anomalies dans son carnet, puis referme la faille.

   MODE OPTIONNEL : tant que l'enquête n'est pas activée, le site est 100 %
   normal (anomalies corrigées, aucun carnet). Activation :
     - <BoutonEnquete /> (bouton à placer où l'on veut),
     - ou taper « 2046 » au clavier n'importe où sur le site,
     - ou ouvrir une URL avec #enquete.
   ========================================================================== */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ElementType,
  type ReactNode,
} from "react";

/* -------------------------------------------------------------------------- */
/*  Les 6 anomalies                                                            */
/*  👉 Adapte `zone` si tu places une anomalie ailleurs que prévu.            */
/* -------------------------------------------------------------------------- */
export type AnomalieId = "sablier" | "horloge" | "ombre" | "reflet" | "carte" | "casque";

export type AnomalieInfo = {
  id: AnomalieId;
  titre: string;
  enigme: string; // indice n°1 : toujours visible dans le carnet
  zone: string; // indice n°2 : révélé à la demande
  explication: string; // affichée une fois l'anomalie relevée
};

export const ANOMALIES: AnomalieInfo[] = [
  {
    id: "sablier",
    titre: "Le sablier qui remonte",
    enigme: "Tout ce qui tombe finit par toucher le sol. Presque tout.",
    zone: "Accueil, en haut, à côté du titre.",
    explication: "Le sable monte au lieu de tomber : le bulbe du haut se remplit pendant que celui du bas se vide.",
  },
  {
    id: "horloge",
    titre: "L'horloge à rebours",
    enigme: "Les aiguilles connaissent leur sens de rotation. Une seule l'a oublié.",
    zone: "Pied de page.",
    explication: "La trotteuse tourne dans le sens inverse des aiguilles d'une montre : le temps du voyageur s'écoule à rebours.",
  },
  {
    id: "ombre",
    titre: "L'ombre rebelle",
    enigme: "Sur Mars aussi, la lumière obéit à des règles. Compare les ombres.",
    zone: "Accueil, l'illustration du rover martien.",
    explication: "Le soleil est à gauche et les rochers projettent leur ombre à droite… mais l'ombre du rover part vers le soleil.",
  },
  {
    id: "reflet",
    titre: "Le reflet en retard",
    enigme: "Un miroir dit toujours la vérité. Au même instant, en principe.",
    zone: "Salle 2, l'illustration du lancement au bord du lac.",
    explication: "La fusée a décollé, mais son reflet dans le lac est resté sur le pas de tir : l'eau reflète un instant du passé.",
  },
  {
    id: "carte",
    titre: "La carte à contre-jour",
    enigme: "Toutes les cartes partagent la même lumière. Sauf une.",
    zone: "Accueil, la grille des expositions en lumière.",
    explication: "Une carte projette son ombre vers le haut et s'enfonce au survol, quand les autres s'élèvent : une autre lumière l'éclaire.",
  },
  {
    id: "casque",
    titre: "Le casque qui observe",
    enigme: "Certaines œuvres semblent regarder le visiteur. Une seule le suit vraiment.",
    zone: "Salle 2, la combinaison spatiale.",
    explication: "Le reflet de la visière suit votre curseur : quelqu'un, à l'intérieur du casque, vous observe.",
  },
];

export const TOTAL_ANOMALIES = ANOMALIES.length;
const NUMERO = Object.fromEntries(ANOMALIES.map((a, i) => [a.id, i + 1])) as Record<AnomalieId, number>;
const STORAGE_KEY = "musee-futur:enquete:v1";

function isAnomalieId(v: unknown): v is AnomalieId {
  return typeof v === "string" && v in NUMERO;
}

/* -------------------------------------------------------------------------- */
/*  Store persisté (sessionStorage) via useSyncExternalStore                  */
/* -------------------------------------------------------------------------- */
type Persisted = {
  actif: boolean;
  found: AnomalieId[];
  hints: AnomalieId[];
  repaired: boolean;
  observations: number;
  startedAt: number | null;
  finishedAt: number | null;
};
const INITIAL: Persisted = { actif: false, found: [], hints: [], repaired: false, observations: 0, startedAt: null, finishedAt: null };

const listeners = new Set<() => void>();
let current: Persisted = INITIAL;
let loaded = false;

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const p = JSON.parse(raw) as Partial<Persisted>;
    current = {
      actif: !!p.actif,
      found: Array.isArray(p.found) ? Array.from(new Set(p.found.filter(isAnomalieId))) : [],
      hints: Array.isArray(p.hints) ? Array.from(new Set(p.hints.filter(isAnomalieId))) : [],
      repaired: !!p.repaired,
      observations: typeof p.observations === "number" ? p.observations : 0,
      startedAt: typeof p.startedAt === "number" ? p.startedAt : null,
      finishedAt: typeof p.finishedAt === "number" ? p.finishedAt : null,
    };
  } catch {
    /* pas de stockage : on joue sans persistance */
  }
}

const store = {
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  get(): Persisted {
    load();
    return current;
  },
  server(): Persisted {
    return INITIAL;
  },
  update(fn: (s: Persisted) => Persisted) {
    load();
    const next = fn(current);
    if (next === current) return;
    current = next;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(current));
    } catch {
      /* ignore */
    }
    listeners.forEach((l) => l());
  },
};
const noop = () => () => {};

/* -------------------------------------------------------------------------- */
/*  Son discret : un trait de plume (Web Audio, aucun fichier)                */
/* -------------------------------------------------------------------------- */
let audio: AudioContext | null = null;
function plume(final = false) {
  try {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    audio ??= new Ctor();
    const notes = final ? [392, 494, 587, 784] : [523, 392];
    notes.forEach((f, i) => {
      const t = audio!.currentTime + i * 0.09;
      const o = audio!.createOscillator();
      const g = audio!.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.connect(g);
      g.connect(audio!.destination);
      o.start(t);
      o.stop(t + 0.4);
    });
  } catch {
    /* audio indisponible */
  }
}

/* -------------------------------------------------------------------------- */
/*  Contexte                                                                   */
/* -------------------------------------------------------------------------- */
type Ctx = {
  hydrated: boolean;
  state: Persisted;
  loupe: boolean;
  setLoupe: (v: boolean) => void;
  isFound: (id: AnomalieId) => boolean;
  /** true quand les anomalies doivent s'afficher normalement (mode éteint ou faille refermée) */
  repaired: boolean;
  /** le mode enquête est-il activé ? */
  actif: boolean;
  activer: () => void;
  desactiver: () => void;
  basculer: () => void;
};
const EnqueteCtx = createContext<Ctx | null>(null);

export function useEnquete(): Ctx {
  const c = useContext(EnqueteCtx);
  if (!c) throw new Error("useEnquete() doit être utilisé dans <EnqueteProvider> (app/layout.tsx).");
  return c;
}

type Note = { key: number; x: number; y: number; text: string; found: boolean };

export function EnqueteProvider({ children }: { children: ReactNode }) {
  const hydrated = useSyncExternalStore(noop, () => true, () => false);
  const state = useSyncExternalStore(store.subscribe, store.get, store.server);
  const [loupe, setLoupe] = useState(false);
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  const [pulse, setPulse] = useState(0);
  const [faille, setFaille] = useState(0);
  const keyRef = useRef(0);
  const actif = hydrated && state.actif;

  const activer = useCallback(() => {
    if (store.get().actif) return;
    store.update((p) => ({ ...p, actif: true }));
    setFaille((f) => f + 1);
    setOpen(true);
  }, []);
  const desactiver = useCallback(() => {
    store.update((p) => ({ ...p, actif: false }));
    setLoupe(false);
    setOpen(false);
  }, []);
  const basculer = useCallback(() => (store.get().actif ? desactiver() : activer()), [activer, desactiver]);

  /* --- raccourci clavier : taper « 2046 » (bascule) + lien #enquete --- */
  useEffect(() => {
    let buf = "";
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key.length !== 1) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      buf = (buf + e.key).slice(-4);
      if (buf === "2046") {
        buf = "";
        basculer();
      }
    };
    const onHash = () => {
      if (window.location.hash === "#enquete") activer();
    };
    onHash();
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, [activer, basculer]);

  /* --- fin d'animation d'ouverture de faille --- */
  useEffect(() => {
    if (!faille) return;
    const t = setTimeout(() => setFaille(0), 1300);
    return () => clearTimeout(t);
  }, [faille]);

  const note = useCallback((x: number, y: number, text: string, found: boolean) => {
    const key = ++keyRef.current;
    setNotes((n) => [...n.slice(-4), { key, x, y, text, found }]);
    setTimeout(() => setNotes((n) => n.filter((m) => m.key !== key)), 1600);
  }, []);

  /* --- clics : en mode enquête, un clic sur une anomalie la consigne ;
         avec la loupe, CHAQUE clic devient une observation --- */
  useEffect(() => {
    document.documentElement.classList.toggle("enquete-loupe", actif && loupe);
    if (!actif) return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || t.closest("[data-enquete-ui]")) return;
      const surAnomalie = !!t.closest("[data-anomalie]");
      if (!loupe && !surAnomalie) return; // sans loupe, le site reste cliquable normalement
      e.preventDefault();
      e.stopPropagation();
      const zone = t.closest<HTMLElement>("[data-anomalie]");
      const id = zone?.dataset.anomalie;
      const s = store.get();
      const now = Date.now();
      if (isAnomalieId(id) && !s.found.includes(id)) {
        const found = [...s.found, id];
        const done = found.length >= TOTAL_ANOMALIES;
        store.update((p) => ({ ...p, found, observations: p.observations + 1, startedAt: p.startedAt ?? now, finishedAt: done ? now : null }));
        note(e.clientX, e.clientY, `Anomalie n°${NUMERO[id]} consignée`, true);
        plume(done);
        setPulse((p) => p + 1);
        if (done) {
          setLoupe(false);
          setTimeout(() => setOpen(true), 700);
        }
      } else if (isAnomalieId(id)) {
        note(e.clientX, e.clientY, "Déjà consignée dans le carnet.", false);
      } else {
        store.update((p) => ({ ...p, observations: p.observations + 1, startedAt: p.startedAt ?? now }));
        note(e.clientX, e.clientY, "Rien d'anormal ici… en apparence.", false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLoupe(false);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("enquete-loupe");
    };
  }, [actif, loupe, note]);

  const value = useMemo<Ctx>(
    () => ({
      hydrated,
      state,
      loupe,
      setLoupe,
      isFound: (id) => actif && state.found.includes(id),
      repaired: !actif || state.repaired,
      actif,
      activer,
      desactiver,
      basculer,
    }),
    [hydrated, state, loupe, actif, activer, desactiver, basculer],
  );

  return (
    <EnqueteCtx.Provider value={value}>
      {children}
      {loupe && <div aria-hidden className="enquete-cadre pointer-events-none fixed inset-0 z-[2147482990]" />}
      {notes.map((n) => (
        <div key={n.key} aria-hidden>
          {n.found && <span className="enquete-ring" style={{ left: n.x, top: n.y }} />}
          <span className={`enquete-note ${n.found ? "is-found" : ""}`} style={{ left: n.x, top: n.y }}>
            {n.text}
          </span>
        </div>
      ))}
      {faille > 0 && <div key={faille} aria-hidden className="enquete-faille pointer-events-none fixed inset-0 z-[2147483001]" />}
      {actif && <Carnet open={open} setOpen={setOpen} pulse={pulse} />}
    </EnqueteCtx.Provider>
  );
}

/* -------------------------------------------------------------------------- */
/*  Zone d'anomalie : enveloppe l'élément suspect                             */
/* -------------------------------------------------------------------------- */
export function AnomalieZone({
  id,
  children,
  className = "",
  as: Tag = "span",
}: {
  id: AnomalieId;
  children: ReactNode;
  className?: string;
  as?: ElementType;
}) {
  const { isFound } = useEnquete();
  const found = isFound(id);
  return (
    <Tag data-anomalie={id} className={`relative ${found ? "enquete-found" : ""} ${className}`}>
      {children}
      {found && (
        <span aria-hidden className="enquete-tag">
          {NUMERO[id]}
        </span>
      )}
    </Tag>
  );
}

/* -------------------------------------------------------------------------- */
/*  Le carnet d'enquête                                                        */
/* -------------------------------------------------------------------------- */
function duree(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000));
  return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, "0")} s`;
}

function Carnet({ open, setOpen, pulse }: { open: boolean; setOpen: (v: boolean) => void; pulse: number }) {
  const { state, loupe, setLoupe, desactiver } = useEnquete();
  const n = state.found.length;
  const done = n >= TOTAL_ANOMALIES;

  const prendreLoupe = () => {
    setLoupe(!loupe);
    if (!loupe) setOpen(false);
  };
  const indice = (id: AnomalieId) => store.update((s) => (s.hints.includes(id) ? s : { ...s, hints: [...s.hints, id] }));
  const refermer = () => store.update((s) => ({ ...s, repaired: !s.repaired }));
  const recommencer = () => {
    store.update(() => ({ ...INITIAL, actif: true }));
    setOpen(false);
  };

  return (
    <div data-enquete-ui className="fixed bottom-4 left-4 z-[2147482995] font-serif text-[#441004]">
      {open && (
        <div
          role="dialog"
          aria-label="Carnet d'enquête"
          className="enquete-papier mb-3 max-h-[72vh] w-[min(380px,calc(100vw-2rem))] overflow-y-auto rounded-md border border-[#79380B]/40 p-5 shadow-[0_18px_50px_rgba(68,16,4,0.28)]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#79380B] uppercase">Carnet d&apos;enquête</p>
              <h3 className="mt-1 text-xl leading-tight">La chronologie a été abîmée</h3>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer le carnet" className="rounded px-2 text-lg text-[#79380B] hover:bg-[#79380B]/10">
              ×
            </button>
          </div>

          <p className="mt-3 bg-[#FBF5D2] text-[15px] italic leading-7">
            « En revenant de 2046, j&apos;ai laissé des traces. {TOTAL_ANOMALIES} détails du musée ne sont plus à leur place. Aidez-moi à
            les relever. » <span className="not-italic">— le voyageur</span>
          </p>
          <p className="mt-2 font-sans text-xs leading-5 text-[#441004]/70">
            Cliquez sur un détail suspect pour le consigner. La loupe transforme chaque clic en observation.
          </p>

          <ol className="mt-4 space-y-3">
            {ANOMALIES.map((a, i) => {
              const ok = state.found.includes(a.id);
              const hint = state.hints.includes(a.id);
              return (
                <li key={a.id} className={`rounded border px-3 py-2.5 ${ok ? "border-[#8b1e16]/50 bg-[#FFFCEE]" : "border-[#79380B]/20 bg-[#FDF8E4]"}`}>
                  <p className="flex items-baseline gap-2 text-[15px] font-semibold">
                    <span className={`font-sans text-xs ${ok ? "text-[#8b1e16]" : "text-[#79380B]/60"}`}>n°{i + 1}</span>
                    {ok ? a.titre : "Anomalie non relevée"}
                    {ok && <span className="ml-auto font-sans text-xs text-[#8b1e16]">✓</span>}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#441004]/85">{ok ? a.explication : a.enigme}</p>
                  {!ok &&
                    (hint ? (
                      <p className="mt-1 font-sans text-xs font-semibold text-[#79380B]">→ {a.zone}</p>
                    ) : (
                      <button type="button" onClick={() => indice(a.id)} className="mt-1 font-sans text-xs font-semibold text-[#79380B] underline decoration-dotted underline-offset-4 hover:text-[#441004]">
                        Un indice de plus ?
                      </button>
                    ))}
                </li>
              );
            })}
          </ol>

          <p className="mt-4 font-sans text-xs text-[#441004]/70">
            {state.observations} observation{state.observations > 1 ? "s" : ""} · {state.hints.length} indice{state.hints.length > 1 ? "s" : ""} utilisé{state.hints.length > 1 ? "s" : ""}
            {done && state.startedAt && state.finishedAt ? ` · enquête bouclée en ${duree(state.finishedAt - state.startedAt)}` : ""}
          </p>

          {done ? (
            <div className="mt-4 border-t border-[#79380B]/25 pt-4">
              <p className="text-[15px] leading-7">
                {state.repaired
                  ? "La faille est refermée : le musée a retrouvé une chronologie cohérente."
                  : "Toutes les traces du voyage sont relevées. Il ne reste qu'à refermer la faille."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2 font-sans">
                <button type="button" onClick={refermer} className="bg-[#79380B] px-4 py-2.5 text-xs font-bold tracking-[0.1em] text-[#FBF5D2] uppercase hover:bg-[#441004]">
                  {state.repaired ? "Rouvrir la faille" : "Refermer la faille"}
                </button>
                <button type="button" onClick={recommencer} className="border border-[#79380B] px-4 py-2.5 text-xs font-bold tracking-[0.1em] text-[#79380B] uppercase hover:bg-[#79380B]/10">
                  Recommencer
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={prendreLoupe}
              className="mt-4 w-full bg-[#79380B] px-4 py-3 font-sans text-xs font-bold tracking-[0.12em] text-[#FBF5D2] uppercase hover:bg-[#441004]"
            >
              {loupe ? "Ranger la loupe" : "Prendre la loupe et observer"}
            </button>
          )}

          <p className="mt-4 flex items-center justify-between gap-3 border-t border-[#79380B]/20 pt-3 font-sans text-[11px] text-[#441004]/60">
            <span>Progression gardée · « 2046 » pour quitter/revenir</span>
            <button type="button" onClick={desactiver} className="font-semibold text-[#79380B] underline decoration-dotted underline-offset-4 hover:text-[#441004]">
              Quitter l&apos;enquête
            </button>
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 font-sans">
        <button
          key={pulse}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className={`flex items-center gap-2 border border-[#79380B]/50 bg-[#FBF5D2] px-3.5 py-2 text-xs font-bold text-[#441004] shadow-md hover:bg-[#FEE39F] ${pulse ? "enquete-pulse" : ""}`}
        >
          <span aria-hidden>🔍</span>
          Carnet d&apos;enquête
          <span className="tabular-nums text-[#8b1e16]">
            {n}/{TOTAL_ANOMALIES}
          </span>
        </button>
        {loupe && (
          <button
            type="button"
            onClick={() => setLoupe(false)}
            className="border border-[#8b1e16]/60 bg-[#FBF5D2] px-3 py-2 text-xs font-bold text-[#8b1e16] shadow-md"
          >
            Loupe active · Échap pour ranger
          </button>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Bouton d'activation, à placer où l'on veut (navbar, footer, page…)        */
/* -------------------------------------------------------------------------- */
export function BoutonEnquete({ className, children }: { className?: string; children?: ReactNode }) {
  const { actif, basculer } = useEnquete();
  return (
    <button
      type="button"
      data-enquete-ui
      onClick={basculer}
      aria-pressed={actif}
      className={
        className ??
        "inline-flex items-center gap-2 border border-[#79380B] px-3.5 py-2 font-sans text-xs font-bold tracking-[0.12em] text-[#79380B] uppercase hover:bg-[#79380B] hover:text-[#FBF5D2]"
      }
    >
      <span aria-hidden>🔍</span>
      {children ?? (actif ? "Quitter l'enquête" : "Mode enquête")}
    </button>
  );
}
