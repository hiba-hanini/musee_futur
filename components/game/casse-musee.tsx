"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bomb, Building2, Hammer, RotateCcw, X } from "lucide-react";

type GameState =
  | "idle"
  | "launch-modal"
  | "countdown"
  | "destruction-mode"
  | "space-mode"
  | "damage-report"
  | "repairing"
  | "restored";
type GameMode = "site" | "space";

interface SimulationStats {
  cards: number;
  images: number;
  textBlocks: number;
  structuralParts: number;
  bricks: number;
}

interface InvoiceLine {
  description: string;
  amount: number;
}

const brickColors = ["#AD6D15", "#EFBB55", "#79380B", "#D56E3B", "#8C9A6B"];
const repairMessages = [
  "Reconstitution des archives…",
  "Restauration des œuvres…",
  "Réinstallation des expositions…",
  "Réalignement de la chronologie…",
  "Réparation du moteur RAG…",
  "Vérification de l’intégrité du patrimoine…",
];
const spaceMessages = [
  "ALERTE : ANOMALIE GRAVITATIONNELLE DÉTECTÉE",
  "PROPULSEURS ACTIVÉS",
  "LE MUSÉE QUITTE SON ORBITE",
  "MISSION : ÉCHEC IMMINENT",
];

function getSimulationStats(mode: GameMode): SimulationStats {
  const articles = document.querySelectorAll("main article").length;
  const images = document.querySelectorAll("main img").length;
  const textBlocks = document.querySelectorAll("main h1, main h2, main h3, main p").length;
  const structuralParts =
    Number(Boolean(document.querySelector("header"))) +
    Number(Boolean(document.querySelector("footer")));
  const mobile = window.matchMedia("(max-width: 640px)").matches;
  return {
    cards: articles,
    images,
    textBlocks,
    structuralParts,
    bricks: mobile ? (mode === "space" ? 36 : 28) : mode === "space" ? 88 : 72,
  };
}

function getInvoiceLines(stats: SimulationStats, mode: GameMode): InvoiceLine[] {
  const lines: InvoiceLine[] = [];
  if (stats.cards > 0) {
    lines.push({
      description:
        stats.cards === 1
          ? "Fragmentation de 1 bloc éditorial"
          : `Fragmentation de ${stats.cards} blocs éditoriaux`,
      amount: stats.cards * 10000,
    });
  }
  if (stats.images > 0) {
    lines.push({
      description: `Démontage de ${stats.images} visuel${stats.images > 1 ? "s" : ""} en fragments`,
      amount: stats.images * 5000,
    });
  }
  lines.push({
    description: `Désassemblage de ${stats.textBlocks} blocs de texte`,
    amount: stats.textBlocks * 2000,
  });
  if (stats.structuralParts > 0) {
    lines.push({
      description: "Effondrement temporaire de l’en-tête et du pied de page",
      amount: stats.structuralParts * 125000,
    });
  }
  if (mode === "space") {
    lines.push(
      { description: "Propulsion du musée dans l’espace", amount: 2000000 },
      { description: "Nettoyage des débris cosmiques", amount: 750000 },
    );
  }
  lines.push({
    description: "Intervention des équipes de restauration",
    amount: 350000,
  });
  return lines;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function CasseMusee() {
  const reduceMotion = useReducedMotion();
  const [state, setState] = React.useState<GameState>("idle");
  const [mode, setMode] = React.useState<GameMode>("site");
  const [countdown, setCountdown] = React.useState(3);
  const [spaceMessageIndex, setSpaceMessageIndex] = React.useState(0);
  const [repairProgress, setRepairProgress] = React.useState(0);
  const [stats, setStats] = React.useState<SimulationStats | null>(null);
  const [invoiceNumber, setInvoiceNumber] = React.useState("");
  const [invoiceDate, setInvoiceDate] = React.useState("");
  const [bricks, setBricks] = React.useState<
    Array<{ id: number; x: number; rotation: number; delay: number; width: number }>
  >([]);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);
  const wasModalOpen = state === "launch-modal";

  React.useEffect(() => {
    if (wasModalOpen) {
      modalRef.current?.focus();
    } else if (state === "idle" || state === "restored") {
      triggerRef.current?.focus();
    }
  }, [wasModalOpen, state]);

  React.useEffect(() => {
    if (state !== "countdown") return;
    if (countdown <= 0) {
      const timer = window.setTimeout(() => {
        const currentStats = getSimulationStats(mode);
        setStats(currentStats);
        setBricks(
          Array.from({ length: currentStats.bricks }, (_, id) => ({
            id,
            x: Math.random() * 100,
            rotation: Math.random() * 900 - 450,
            delay: Math.random() * (reduceMotion ? 0.15 : 2),
            width: 18 + Math.random() * 42,
          }))
        );
        setState(mode === "site" ? "destruction-mode" : "space-mode");
        setInvoiceNumber(`MF-${Math.floor(100000 + Math.random() * 900000)}`);
        setInvoiceDate(
          new Intl.DateTimeFormat("fr-FR", {
            dateStyle: "long",
            timeStyle: "short",
          }).format(new Date())
        );
      }, 0);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(
      () => setCountdown((current) => current - 1),
      reduceMotion ? 200 : 850
    );
    return () => window.clearTimeout(timer);
  }, [countdown, mode, reduceMotion, state]);

  React.useEffect(() => {
    if (state !== "destruction-mode") return;
    const timer = window.setTimeout(() => setState("damage-report"), reduceMotion ? 800 : 6200);
    return () => window.clearTimeout(timer);
  }, [reduceMotion, state]);

  React.useEffect(() => {
    if (state !== "space-mode") return;
    if (spaceMessageIndex >= spaceMessages.length) {
      const timer = window.setTimeout(
        () => setState("damage-report"),
        reduceMotion ? 500 : 2500
      );
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(
      () => setSpaceMessageIndex((current) => current + 1),
      reduceMotion ? 350 : 1500
    );
    return () => window.clearTimeout(timer);
  }, [reduceMotion, spaceMessageIndex, state]);

  React.useEffect(() => {
    if (state !== "repairing") return;
    let progress = 0;
    let completionTimer: number | undefined;
    const timer = window.setInterval(() => {
      progress = Math.min(progress + (reduceMotion ? 25 : 4), 100);
      setRepairProgress(progress);
      if (progress === 100) {
        window.clearInterval(timer);
        completionTimer = window.setTimeout(
          () => setState("restored"),
          reduceMotion ? 0 : 650
        );
      }
    }, reduceMotion ? 50 : 180);
    return () => {
      window.clearInterval(timer);
      if (completionTimer !== undefined) window.clearTimeout(completionTimer);
    };
  }, [reduceMotion, state]);

  React.useEffect(() => {
    if (state === "idle") return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") resetGame();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [state]);

  function resetGame() {
    setState("idle");
    setStats(null);
    setBricks([]);
    setRepairProgress(0);
    setCountdown(3);
    setSpaceMessageIndex(0);
  }

  function startGame(nextMode: GameMode) {
    setMode(nextMode);
    setCountdown(3);
    setSpaceMessageIndex(0);
    setState("countdown");
  }

  const invoiceLines = stats ? getInvoiceLines(stats, mode) : [];
  const total = invoiceLines.reduce((sum, line) => sum + line.amount, 0);
  const simulationRunning =
    state === "countdown" ||
    state === "destruction-mode" ||
    state === "space-mode" ||
    state === "repairing";

  return (
    <>
      {state === "idle" && (
        <button
          ref={triggerRef}
          type="button"
          title="Et si on détruisait le musée ?"
          aria-label="Casse-Musée — Et si on détruisait le musée ?"
          onClick={() => setState("launch-modal")}
          className="casse-musee-trigger fixed right-4 bottom-4 z-[45] inline-flex items-center gap-2 border border-[#8B1E16] bg-[#441004] px-4 py-3 text-xs font-bold tracking-wide text-[#FBF5D2] shadow-lg transition-transform hover:-translate-y-1 hover:bg-[#79380B] sm:right-6 sm:bottom-6"
        >
          <span aria-hidden="true">💣</span>
          Casse-Musée
        </button>
      )}

      <AnimatePresence>
        {state === "launch-modal" && (
          <motion.div
            className="fixed inset-0 z-[80] grid place-items-center overflow-y-auto bg-[#1a0805]/75 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setState("idle");
            }}
          >
            <motion.div
              ref={modalRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-labelledby="casse-title"
              className="relative my-auto w-full max-w-xl border border-[#AD6D15]/40 bg-[#FBF5D2] p-6 text-[#441004] shadow-2xl sm:p-9"
              initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <button
                type="button"
                onClick={() => setState("idle")}
                aria-label="Annuler et fermer"
                className="absolute top-4 right-4 p-2 text-[#441004]/60 hover:text-[#441004]"
              >
                <X className="h-5 w-5" />
              </button>
              <p className="text-[10px] font-bold tracking-[0.22em] text-[#AD6D15] uppercase">
                ⚠ Protocole de destruction activé
              </p>
              <h2 id="casse-title" className="font-display mt-3 text-4xl font-semibold">
                Une petite catastrophe ?
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-6 text-[#441004]/70">
                Vous êtes sur le point de compromettre l’intégrité du Musée du
                Futur. Cette opération est totalement irréversible… enfin,
                presque. Tout reste une simulation visuelle, promis.
              </p>

              <div className="mt-7 grid gap-3">
                <button
                  type="button"
                  onClick={() => startGame("site")}
                  className="flex items-start gap-4 border border-[#79380B]/20 bg-white/65 p-4 text-left transition-colors hover:border-[#79380B] hover:bg-[#FEE39F]/50"
                >
                  <Bomb className="mt-1 h-5 w-5 shrink-0 text-[#79380B]" />
                  <span>
                    <span className="block text-xs font-extrabold tracking-wide uppercase">
                      Casser tout le site
                    </span>
                    <span className="mt-1 block text-xs text-[#441004]/65">
                      Transformer cette page en un champ de débris et de briques.
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => startGame("space")}
                  className="flex items-start gap-4 border border-[#79380B]/20 bg-white/65 p-4 text-left transition-colors hover:border-[#79380B] hover:bg-[#FEE39F]/50"
                >
                  <Building2 className="mt-1 h-5 w-5 shrink-0 text-[#79380B]" />
                  <span>
                    <span className="block text-xs font-extrabold tracking-wide uppercase">
                      Casser le musée
                    </span>
                    <span className="mt-1 block text-xs text-[#441004]/65">
                      Envoyer le musée dans l’espace. Catastrophe intergalactique garantie.
                    </span>
                  </span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setState("idle")}
                className="mt-6 w-full border border-[#79380B]/20 px-4 py-3 text-xs font-semibold text-[#441004]/70 hover:border-[#79380B]"
              >
                Annuler, je suis un visiteur responsable.
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {simulationRunning && (
          <motion.div
            className={`casse-musee-overlay fixed inset-0 z-[75] overflow-hidden ${
              state === "space-mode" ? "casse-space" : "casse-chaos"
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Simulation temporaire Casse-Musée"
          >
            <button
              type="button"
              onClick={resetGame}
              className="absolute top-4 right-4 z-30 inline-flex items-center gap-2 border border-white/35 bg-black/50 px-3 py-2 text-xs font-semibold text-white"
            >
              <X className="h-4 w-4" />
              Quitter
            </button>

            {state === "countdown" && (
              <div className="absolute inset-0 z-20 grid place-items-center bg-black/45 text-center text-white">
                <motion.div
                  key={countdown}
                  initial={{ scale: 1.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="font-display text-[min(42vw,220px)] font-bold leading-none"
                >
                  {countdown > 0 ? countdown : "BOUM"}
                </motion.div>
                <p className="absolute bottom-1/4 px-4 text-sm font-bold tracking-[0.22em] uppercase">
                  Intégrité du musée : 0 %
                </p>
              </div>
            )}

            {(state === "destruction-mode" || state === "space-mode") && (
              <>
                {state === "space-mode" && (
                  <>
                    <div className="casse-stars" aria-hidden="true" />
                    <div className="casse-planet casse-planet-one" aria-hidden="true" />
                    <div className="casse-planet casse-planet-two" aria-hidden="true" />
                    <div className="absolute top-20 left-1/2 z-10 w-[min(80vw,460px)] -translate-x-1/2 text-center">
                      <p className="font-mono text-xs font-bold tracking-[0.15em] text-[#FEE39F] sm:text-sm">
                        {spaceMessages[Math.min(spaceMessageIndex, spaceMessages.length - 1)]}
                      </p>
                    </div>
                    <div className="casse-museum-ship" aria-label="Musée en voyage spatial">
                      <div className="casse-ship-dome" />
                      <div className="casse-ship-body">MUSÉE DU FUTUR</div>
                      <div className="casse-ship-thruster" />
                    </div>
                    <div className="absolute top-4 left-4 z-20 border border-white/20 bg-black/45 p-3 font-mono text-[10px] leading-5 text-[#FEE39F] sm:text-xs">
                      <div>ALTITUDE : {Math.min(spaceMessageIndex * 12840, 51360)} km</div>
                      <div>VITESSE : {Math.min(spaceMessageIndex * 7400, 29600)} km/h</div>
                      <div>INTÉGRITÉ : {Math.max(0, 100 - spaceMessageIndex * 25)} %</div>
                      <div>MISSION : ÉCHEC IMMINENT</div>
                    </div>
                  </>
                )}
                {state === "destruction-mode" && (
                  <div className="absolute top-16 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap bg-[#441004] px-5 py-3 text-center font-mono text-xs font-bold tracking-widest text-[#FEE39F] sm:text-base">
                    INTÉGRITÉ DU MUSÉE : 0 %
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0">
                  {bricks.map((brick) => (
                    <motion.div
                      key={brick.id}
                      className="casse-brick"
                      style={{
                        left: `${brick.x}%`,
                        width: brick.width,
                        backgroundColor: brickColors[brick.id % brickColors.length],
                      }}
                      initial={{ y: "-15vh", rotate: 0, opacity: 0 }}
                      animate={{
                        y: "110vh",
                        rotate: brick.rotation,
                        opacity: [0, 1, 1, 0.85],
                      }}
                      transition={{
                        duration: reduceMotion ? 1.8 : 3.5 + (brick.id % 5) * 0.5,
                        delay: brick.delay,
                        ease: [0.2, 0.7, 0.45, 1],
                      }}
                    >
                      <span />
                    </motion.div>
                  ))}
                </div>
                {state === "space-mode" && spaceMessageIndex >= spaceMessages.length && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="absolute inset-0 z-20 grid place-items-center bg-black/55 px-5 text-center text-white"
                  >
                    <div>
                      <p className="font-display text-4xl font-bold sm:text-6xl">
                        Oups. On a un peu abusé.
                      </p>
                      <p className="mt-4 text-sm text-white/75 sm:text-base">
                        Le patrimoine numérique vient de quitter la planète Terre.
                      </p>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state === "damage-report" && stats && (
          <motion.div
            className="fixed inset-0 z-[78] overflow-y-auto bg-[#1a0805]/85 p-4 sm:p-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="damage-title"
          >
            <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center py-8">
              <motion.article
                className="casse-invoice relative w-full max-w-xl p-6 text-[#2d211b] sm:p-10"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <button
                  type="button"
                  onClick={resetGame}
                  aria-label="Fermer et retourner au musée"
                  className="absolute top-3 right-3 p-2 text-[#441004]/55 hover:text-[#441004]"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="border-b border-[#441004]/25 pb-5 text-center">
                  <p className="font-mono text-[10px] tracking-[0.18em] text-[#79380B] uppercase">
                    Musée du Futur · Service de reconstruction
                  </p>
                  <h2 id="damage-title" className="font-display mt-3 text-3xl font-bold">
                    Facture officielle des dégâts
                  </h2>
                  <p className="mt-2 text-xs text-[#441004]/65">
                    Gestion des catastrophes culturelles
                  </p>
                </div>
                <div className="mt-5 flex justify-between gap-4 font-mono text-[10px] sm:text-xs">
                  <span>FACTURE {invoiceNumber}</span>
                  <span>{invoiceDate}</span>
                </div>
                <div className="mt-6 space-y-3">
                  {invoiceLines.map((line) => (
                    <div
                      key={line.description}
                      className="flex justify-between gap-5 border-b border-dashed border-[#441004]/20 pb-2 text-xs sm:text-sm"
                    >
                      <span>{line.description}</span>
                      <span className="shrink-0 font-mono">
                        {formatCurrency(line.amount)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex justify-between border-t-2 border-[#441004] pt-4 font-mono text-sm font-bold sm:text-base">
                  <span>TOTAL À RÉGLER</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#441004]/20 py-4 font-mono text-[10px] sm:text-xs">
                  <span>Briques simulées : {stats.bricks}</span>
                  <span>Éléments touchés : {stats.cards + stats.images + stats.textBlocks + stats.structuralParts}</span>
                </div>
                <div className="casse-stamp" aria-label="Non remboursable">
                  Non remboursable
                </div>
                <p className="mt-5 text-center text-[10px] italic text-[#441004]/60 sm:text-xs">
                  Votre responsabilité financière est estimée à plusieurs milliards.
                  Merci de ne pas quitter la galaxie avant règlement.
                </p>
              </motion.article>
              <button
                type="button"
                onClick={() => {
                  setRepairProgress(0);
                  setState("repairing");
                }}
                className="mt-5 inline-flex w-full max-w-xl items-center justify-center gap-3 bg-[#EFBB55] px-6 py-4 text-sm font-extrabold tracking-wide text-[#441004] transition-colors hover:bg-[#FEE39F]"
              >
                <Hammer className="h-5 w-5" />
                Réparer le musée
              </button>
              <p className="mt-2 text-xs text-white/70">Bon… il va falloir tout remettre en place.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state === "repairing" && (
          <motion.div
            className="fixed inset-0 z-[79] grid place-items-center overflow-hidden bg-[#441004] px-6 text-center text-[#FBF5D2]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            role="dialog"
            aria-modal="true"
            aria-label="Réparation du musée"
          >
            <div className="w-full max-w-lg">
              <div className="relative mx-auto mb-8 h-28 w-28">
                {bricks.slice(0, 16).map((brick, index) => (
                  <motion.span
                    key={brick.id}
                    className="absolute h-7 w-7 border border-[#FBF5D2]/20"
                    style={{
                      left: `${(index % 4) * 24}%`,
                      top: `${Math.floor(index / 4) * 24}%`,
                      backgroundColor: brickColors[index % brickColors.length],
                    }}
                    animate={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
                    initial={{
                      x: (brick.x - 50) * 2,
                      y: -120 - index * 6,
                      rotate: brick.rotation,
                      opacity: 0.2,
                    }}
                    transition={{
                      duration: reduceMotion ? 0.15 : 0.8,
                      delay: reduceMotion ? 0 : index * 0.035,
                    }}
                  />
                ))}
              </div>
              <p className="font-display text-3xl font-semibold sm:text-4xl">
                Reconstruction en cours
              </p>
              <p className="mt-4 min-h-6 text-sm text-[#FEE39F]">
                {repairMessages[
                  Math.min(
                    Math.floor(repairProgress / (100 / repairMessages.length)),
                    repairMessages.length - 1
                  )
                ]}
              </p>
              <div
                className="mt-7 h-2 overflow-hidden bg-white/15"
                role="progressbar"
                aria-label="Progression de la réparation"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={repairProgress}
              >
                <motion.div
                  className="h-full bg-[#EFBB55]"
                  animate={{ width: `${repairProgress}%` }}
                />
              </div>
              <p className="mt-2 font-mono text-xs">{repairProgress}%</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state === "restored" && (
          <motion.div
            className="fixed inset-0 z-[79] grid place-items-center bg-[#FBF5D2]/95 px-6 text-center text-[#441004] backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            role="status"
          >
            <div>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 14 }}
                className="mx-auto grid h-16 w-16 place-items-center border border-[#79380B]/25 bg-[#FEE39F]"
              >
                <RotateCcw className="h-7 w-7 text-[#79380B]" />
              </motion.div>
              <h2 className="font-display mt-6 text-4xl font-semibold sm:text-5xl">
                Le Musée du Futur est de nouveau opérationnel.
              </h2>
              <p className="mt-3 text-sm text-[#441004]/65">
                Merci d’avoir participé à cette catastrophe culturelle.
              </p>
              <button
                type="button"
                onClick={resetGame}
                className="mt-7 bg-[#79380B] px-6 py-3 text-xs font-bold tracking-wide text-[#FBF5D2]"
              >
                Retourner au musée
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
