"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Hammer, RotateCcw, X } from "lucide-react";

type GameState = "idle" | "launch-modal" | "playing" | "damage-report" | "repairing" | "restored";
type BrickKind = "article" | "image" | "heading" | "text";

interface SourceBrick {
  id: number;
  kind: BrickKind;
  label: string;
}

interface Brick extends SourceBrick {
  x: number;
  y: number;
  width: number;
  height: number;
  alive: boolean;
}

interface GameModel {
  width: number;
  height: number;
  bricks: Brick[];
  paddle: { x: number; width: number; height: number; y: number };
  ball: { x: number; y: number; vx: number; vy: number; radius: number };
  launched: boolean;
  lives: number;
  score: number;
  hits: BrickKind[];
  finished: boolean;
}

interface GameHud {
  score: number;
  lives: number;
  destroyed: number;
  total: number;
  launched: boolean;
}

interface DamageStats {
  score: number;
  total: number;
  destroyedByKind: Record<BrickKind, number>;
}

interface InvoiceLine {
  description: string;
  amount: number;
}

const brickColors: Record<BrickKind, string> = {
  article: "#D56E3B",
  image: "#8C9A6B",
  heading: "#EFBB55",
  text: "#AD6D15",
};

const brickNames: Record<BrickKind, string> = {
  article: "carte d’exposition",
  image: "visuel",
  heading: "titre",
  text: "bloc de texte",
};

const brickPrices: Record<BrickKind, number> = {
  article: 12000,
  image: 5000,
  heading: 2500,
  text: 1000,
};

const repairMessages = [
  "Réinstallation des expositions…",
  "Restauration des visuels…",
  "Reconstitution des textes…",
  "Vérification de l’intégrité du musée…",
];

const emptyDamage = (): Record<BrickKind, number> => ({
  article: 0,
  image: 0,
  heading: 0,
  text: 0,
});

function getPageBricks(): SourceBrick[] {
  const sources: SourceBrick[] = [];
  const selectors: Array<{ selector: string; kind: BrickKind }> = [
    { selector: "main article", kind: "article" },
    { selector: "main img", kind: "image" },
    { selector: "main h1, main h2, main h3", kind: "heading" },
    { selector: "main p", kind: "text" },
  ];

  for (const { selector, kind } of selectors) {
    document.querySelectorAll(selector).forEach((element) => {
      const label =
        kind === "image"
          ? element.getAttribute("alt") || "Visuel du musée"
          : kind === "article"
            ? element.querySelector("h1, h2, h3")?.textContent?.trim() ||
              element.textContent?.trim() ||
              "Carte d’exposition"
            : element.textContent?.trim();
      if (label) sources.push({ id: sources.length, kind, label: label.replace(/\s+/g, " ").slice(0, 100) });
    });
  }

  if (sources.length === 0) {
    sources.push({ id: 0, kind: "heading", label: document.title || "Musée du Futur" });
  }

  const mobile = window.matchMedia("(max-width: 640px)").matches;
  const columns = Math.max(3, Math.min(10, Math.floor((window.innerWidth - 32) / 94)));
  const rows = Math.max(4, Math.floor((window.innerHeight - 245) / 38));
  return sources.slice(0, mobile ? Math.min(36, columns * rows) : 72);
}

function layoutBricks(
  sources: SourceBrick[],
  width: number,
  existing: Brick[] = []
): Brick[] {
  const columns = Math.max(3, Math.min(10, Math.floor((width - 32) / 94)));
  const gap = 7;
  const margin = 16;
  const brickWidth = (width - margin * 2 - gap * (columns - 1)) / columns;
  const aliveById = new Map(existing.map((brick) => [brick.id, brick.alive]));

  return sources.map((source, index) => ({
    ...source,
    x: margin + (index % columns) * (brickWidth + gap),
    y: 145 + Math.floor(index / columns) * 38,
    width: brickWidth,
    height: 29,
    alive: aliveById.get(source.id) ?? true,
  }));
}

function drawText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number
) {
  let visible = text;
  while (visible.length > 3 && context.measureText(visible).width > maxWidth) {
    visible = `${visible.slice(0, -4)}…`;
  }
  context.fillText(visible, x, y, maxWidth);
}

function drawGame(context: CanvasRenderingContext2D, game: GameModel) {
  const { width, height, bricks, ball, paddle } = game;
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#24100B");
  background.addColorStop(1, "#754118");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.textBaseline = "middle";
  context.font = "600 10px Manrope, sans-serif";
  bricks.forEach((brick) => {
    if (!brick.alive) return;
    context.fillStyle = brickColors[brick.kind];
    context.beginPath();
    context.roundRect(brick.x, brick.y, brick.width, brick.height, 4);
    context.fill();
    context.strokeStyle = "rgba(251, 245, 210, 0.6)";
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = "#2D1308";
    drawText(context, brick.label, brick.x + 6, brick.y + brick.height / 2, brick.width - 12);
  });

  context.shadowColor = "#FEE39F";
  context.shadowBlur = 16;
  context.fillStyle = "#FBF5D2";
  context.beginPath();
  context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  context.fill();
  context.shadowBlur = 0;

  context.fillStyle = "#EFBB55";
  context.beginPath();
  context.roundRect(paddle.x, paddle.y, paddle.width, paddle.height, 8);
  context.fill();
  context.strokeStyle = "#FBF5D2";
  context.lineWidth = 2;
  context.stroke();
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function getInvoiceLines(stats: DamageStats): InvoiceLine[] {
  return (Object.keys(brickNames) as BrickKind[])
    .filter((kind) => stats.destroyedByKind[kind] > 0)
    .map((kind) => ({
      description: `Reconstruction : ${brickNames[kind]} × ${stats.destroyedByKind[kind]}`,
      amount: brickPrices[kind] * stats.destroyedByKind[kind],
    }));
}

export function CasseMusee() {
  const reduceMotion = useReducedMotion();
  const [state, setState] = React.useState<GameState>("idle");
  const [hud, setHud] = React.useState<GameHud>({
    score: 0,
    lives: 3,
    destroyed: 0,
    total: 0,
    launched: false,
  });
  const [damageStats, setDamageStats] = React.useState<DamageStats | null>(null);
  const [invoiceNumber, setInvoiceNumber] = React.useState("");
  const [invoiceDate, setInvoiceDate] = React.useState("");
  const [repairProgress, setRepairProgress] = React.useState(0);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const gameRef = React.useRef<GameModel | null>(null);
  const pendingSourcesRef = React.useRef<SourceBrick[]>([]);
  const keysRef = React.useRef(new Set<string>());

  const resetGame = React.useCallback(() => {
    gameRef.current = null;
    setState("idle");
    setDamageStats(null);
    setRepairProgress(0);
    setHud({ score: 0, lives: 3, destroyed: 0, total: 0, launched: false });
  }, []);

  React.useEffect(() => {
    if (state === "launch-modal") {
      modalRef.current?.focus();
    } else if (state === "idle" || state === "restored") {
      triggerRef.current?.focus();
    }
  }, [state]);

  React.useEffect(() => {
    if (state !== "playing") return;
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;
    const canvasContext = canvasElement.getContext("2d");
    if (!canvasContext) return;
    const activeCanvas: HTMLCanvasElement = canvasElement;
    const activeContext: CanvasRenderingContext2D = canvasContext;
    const pressedKeys = keysRef.current;

    const rect = activeCanvas.getBoundingClientRect();
    let model: GameModel = {
      width: rect.width,
      height: rect.height,
      bricks: layoutBricks(pendingSourcesRef.current, rect.width),
      paddle: { x: rect.width / 2 - 54, width: 108, height: 15, y: rect.height - 70 },
      ball: { x: rect.width / 2, y: rect.height - 84, vx: 0, vy: 0, radius: 8 },
      launched: false,
      lives: 3,
      score: 0,
      hits: [],
      finished: false,
    };
    gameRef.current = model;
    setHud({
      score: 0,
      lives: model.lives,
      destroyed: 0,
      total: model.bricks.length,
      launched: false,
    });

    function resizeCanvas() {
      const bounds = activeCanvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      activeCanvas.width = Math.round(bounds.width * pixelRatio);
      activeCanvas.height = Math.round(bounds.height * pixelRatio);
      activeContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      model = {
        ...model,
        width: bounds.width,
        height: bounds.height,
        bricks: layoutBricks(pendingSourcesRef.current, bounds.width, model.bricks),
        paddle: {
          ...model.paddle,
          width: Math.min(108, bounds.width * 0.3),
          x: Math.max(0, Math.min(bounds.width - model.paddle.width, model.paddle.x)),
          y: bounds.height - 70,
        },
        ball: {
          ...model.ball,
          x: model.launched ? Math.min(model.ball.x, bounds.width - 10) : bounds.width / 2,
          y: model.launched ? model.ball.y : bounds.height - 84,
        },
      };
      gameRef.current = model;
    }

    function pointerX(event: PointerEvent) {
      const bounds = activeCanvas.getBoundingClientRect();
      return event.clientX - bounds.left;
    }

    function onPointerMove(event: PointerEvent) {
      const x = pointerX(event);
      model.paddle.x = Math.max(0, Math.min(model.width - model.paddle.width, x - model.paddle.width / 2));
      if (!model.launched) model.ball.x = x;
    }

    function launchBall() {
      if (model.launched || model.finished) return;
      model.launched = true;
      model.ball.vx = 0;
      model.ball.vy = -460;
      setHud((current) => ({ ...current, launched: true }));
    }

    function onPointerDown(event: PointerEvent) {
      onPointerMove(event);
      launchBall();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (["ArrowLeft", "ArrowRight", " ", "a", "d", "A", "D"].includes(event.key)) {
        event.preventDefault();
      }
      if (event.key === " ") launchBall();
      pressedKeys.add(event.key.toLowerCase());
    }

    function onKeyUp(event: KeyboardEvent) {
      pressedKeys.delete(event.key.toLowerCase());
    }

    function finishGame() {
      if (model.finished) return;
      model.finished = true;
      const destroyedByKind = emptyDamage();
      model.hits.forEach((kind) => {
        destroyedByKind[kind] += 1;
      });
      setDamageStats({
        score: model.score,
        total: model.bricks.length,
        destroyedByKind,
      });
      setInvoiceNumber(`MF-${Math.floor(100000 + Math.random() * 900000)}`);
      setInvoiceDate(
        new Intl.DateTimeFormat("fr-FR", {
          dateStyle: "long",
          timeStyle: "short",
        }).format(new Date())
      );
      setState("damage-report");
    }

    let animationFrame = 0;
    let lastFrame = 0;
    let hudFrame = 0;

    function frame(timestamp: number) {
      const delta = Math.min((timestamp - (lastFrame || timestamp)) / 1000, 0.032);
      lastFrame = timestamp;

      const move = (pressedKeys.has("arrowleft") || pressedKeys.has("a") ? -1 : 0) +
        (pressedKeys.has("arrowright") || pressedKeys.has("d") ? 1 : 0);
      model.paddle.x = Math.max(
        0,
        Math.min(model.width - model.paddle.width, model.paddle.x + move * 520 * delta)
      );
      if (!model.launched) {
        model.ball.x = model.paddle.x + model.paddle.width / 2;
        model.ball.y = model.paddle.y - model.ball.radius - 2;
      } else {
        const ball = model.ball;
        ball.x += ball.vx * delta;
        ball.y += ball.vy * delta;

        if (ball.x < ball.radius) {
          ball.x = ball.radius;
          ball.vx = Math.abs(ball.vx);
        } else if (ball.x > model.width - ball.radius) {
          ball.x = model.width - ball.radius;
          ball.vx = -Math.abs(ball.vx);
        }
        if (ball.y < ball.radius) {
          ball.y = ball.radius;
          ball.vy = Math.abs(ball.vy);
        }

        if (
          ball.vy > 0 &&
          ball.y + ball.radius >= model.paddle.y &&
          ball.y - ball.radius <= model.paddle.y + model.paddle.height &&
          ball.x >= model.paddle.x &&
          ball.x <= model.paddle.x + model.paddle.width
        ) {
          const hitOffset =
            (ball.x - (model.paddle.x + model.paddle.width / 2)) / (model.paddle.width / 2);
          const speed = Math.min(620, Math.hypot(ball.vx, ball.vy) * 1.025);
          ball.vx = hitOffset * speed * 0.82;
          ball.vy = -Math.sqrt(speed * speed - ball.vx * ball.vx);
          ball.y = model.paddle.y - ball.radius - 1;
        } else if (ball.y - ball.radius > model.height) {
          model.lives -= 1;
          if (model.lives === 0) {
            finishGame();
          } else {
            model.launched = false;
            ball.vx = 0;
            ball.vy = 0;
            ball.x = model.paddle.x + model.paddle.width / 2;
            ball.y = model.paddle.y - ball.radius - 2;
          }
        }

        if (model.launched && !model.finished) {
          const brick = model.bricks.find(
            (item) =>
              item.alive &&
              ball.x + ball.radius >= item.x &&
              ball.x - ball.radius <= item.x + item.width &&
              ball.y + ball.radius >= item.y &&
              ball.y - ball.radius <= item.y + item.height
          );
          if (brick) {
            brick.alive = false;
            model.hits.push(brick.kind);
            model.score += brick.kind === "article" ? 300 : brick.kind === "image" ? 200 : 100;
            ball.vy *= -1;
            if (model.bricks.every((item) => !item.alive)) finishGame();
          }
        }
      }

      if (model.finished) return;
      drawGame(activeContext, model);
      if (hudFrame++ % 8 === 0) {
        setHud({
          score: model.score,
          lives: model.lives,
          destroyed: model.hits.length,
          total: model.bricks.length,
          launched: model.launched,
        });
      }
      animationFrame = window.requestAnimationFrame(frame);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    activeCanvas.addEventListener("pointermove", onPointerMove);
    activeCanvas.addEventListener("pointerdown", onPointerDown);
    animationFrame = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      activeCanvas.removeEventListener("pointermove", onPointerMove);
      activeCanvas.removeEventListener("pointerdown", onPointerDown);
      pressedKeys.clear();
      gameRef.current = null;
    };
  }, [state]);

  React.useEffect(() => {
    if (state !== "repairing") return;
    let progress = 0;
    let completionTimer: number | undefined;
    const timer = window.setInterval(() => {
      progress = Math.min(progress + (reduceMotion ? 25 : 5), 100);
      setRepairProgress(progress);
      if (progress === 100) {
        window.clearInterval(timer);
        completionTimer = window.setTimeout(
          () => setState("restored"),
          reduceMotion ? 0 : 500
        );
      }
    }, reduceMotion ? 50 : 160);
    return () => {
      window.clearInterval(timer);
      if (completionTimer !== undefined) window.clearTimeout(completionTimer);
    };
  }, [reduceMotion, state]);

  React.useEffect(() => {
    function openFromMuseumStory() {
      setState("launch-modal");
    }

    window.addEventListener("casse-musee:open", openFromMuseumStory);
    return () => window.removeEventListener("casse-musee:open", openFromMuseumStory);
  }, []);

  React.useEffect(() => {
    if (state === "idle") return;
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") resetGame();
    }
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, [resetGame, state]);

  function startGame() {
    pendingSourcesRef.current = getPageBricks();
    setDamageStats(null);
    setHud({ score: 0, lives: 3, destroyed: 0, total: pendingSourcesRef.current.length, launched: false });
    setState("playing");
  }

  const invoiceLines = damageStats ? getInvoiceLines(damageStats) : [];
  const total = invoiceLines.reduce((sum, line) => sum + line.amount, 0);
  const game = gameRef.current;

  return (
    <>
      {state === "idle" && (
        <button
          id="casse-musee-trigger"
          ref={triggerRef}
          type="button"
          title="Jouer au casse-briques du musée"
          aria-label="Jeu du musée : jouer à Casse-Musée, le casse-briques"
          onClick={() => setState("launch-modal")}
          className="casse-musee-trigger fixed right-4 bottom-4 z-[45] inline-flex items-center gap-2 border border-[#8B1E16] bg-[#441004] px-4 py-3 text-xs font-bold tracking-wide text-[#FBF5D2] shadow-lg transition-transform hover:-translate-y-1 hover:bg-[#79380B] sm:right-6 sm:bottom-6"
        >
          <span aria-hidden="true">🧱</span>
          Jouer à Casse-Musée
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
                aria-label="Fermer"
                className="absolute top-4 right-4 p-2 text-[#441004]/60 hover:text-[#441004]"
              >
                <X className="h-5 w-5" />
              </button>
              <p className="text-[10px] font-bold tracking-[0.22em] text-[#AD6D15] uppercase">
                Casse-briques · édition Musée du Futur
              </p>
              <h2 id="casse-title" className="font-display mt-3 text-4xl font-semibold">
                À vous de casser quelque chose.
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-6 text-[#441004]/75">
                Les briques reprennent les vrais titres, textes, images et cartes
                de cette page. Déplacez la raquette, renvoyez la balle et videz
                la galerie. Trois vies, un musée à reconstruire.
              </p>
              <p className="mt-3 text-xs leading-5 text-[#441004]/60">
                La casse est une simulation visuelle : le site et ses données
                restent intacts.
              </p>
              <div className="mt-6 grid gap-2 text-xs text-[#441004]/70 sm:grid-cols-2">
                <span>← → ou A / D : déplacer la raquette</span>
                <span>Espace, clic ou toucher : lancer la balle</span>
              </div>
              <button
                type="button"
                onClick={startGame}
                className="mt-7 w-full bg-[#79380B] px-5 py-4 text-sm font-extrabold tracking-wide text-[#FBF5D2] transition-colors hover:bg-[#441004]"
              >
                Lancer la partie
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state === "playing" && (
          <motion.div
            className="casse-musee-overlay fixed inset-0 z-[75] overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Casse-briques du Musée du Futur"
          >
            <canvas
              ref={canvasRef}
              className="casse-musee-canvas absolute inset-0 h-full w-full touch-none"
              aria-label="Plateau de casse-briques. Les briques représentent le contenu de cette page."
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-3 bg-gradient-to-b from-[#1a0805]/90 to-transparent px-4 pt-4 pb-10 text-[#FBF5D2] sm:px-7 sm:pt-6">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#FEE39F] uppercase">
                  Casse-Musée · Briques = contenu réel
                </p>
                <p className="mt-1 font-display text-2xl font-semibold sm:text-3xl">
                  Démolissez la galerie
                </p>
              </div>
              <div className="flex gap-4 font-mono text-xs font-bold sm:gap-6 sm:text-sm">
                <span>POINTS {hud.score}</span>
                <span>VIES {"♥".repeat(hud.lives)}{"♡".repeat(3 - hud.lives)}</span>
                <span>BRIQUES {hud.destroyed}/{hud.total}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={resetGame}
              className="absolute top-20 right-4 z-20 inline-flex items-center gap-2 border border-white/35 bg-black/50 px-3 py-2 text-xs font-semibold text-white sm:top-6"
            >
              <X className="h-4 w-4" />
              Quitter
            </button>
            <div className="absolute right-4 bottom-5 left-4 z-10 flex items-center justify-center gap-3 text-center text-[10px] font-semibold tracking-wide text-[#FBF5D2]/80 sm:text-xs">
              <span className="hidden sm:inline">FLÈCHES OU A / D POUR BOUGER</span>
              <button
                type="button"
                onClick={() => {
                  if (game && !game.launched) {
                    game.launched = true;
                    game.ball.vy = -460;
                    setHud((current) => ({ ...current, launched: true }));
                  }
                }}
                className="pointer-events-auto border border-[#FEE39F]/60 bg-[#441004]/80 px-4 py-2 text-[#FEE39F] hover:bg-[#79380B]"
              >
                {hud.launched ? "CLIQUEZ SUR LE PLATEAU POUR VISER" : "LANCER LA BALLE"}
              </button>
              <span className="hidden sm:inline">3 VIES · AUCUN DÉGÂT RÉEL</span>
            </div>
            <p className="sr-only" aria-live="polite">
              {hud.destroyed} briques détruites sur {hud.total}. {hud.lives} vie
              {hud.lives === 1 ? "" : "s"} restante{hud.lives === 1 ? "" : "s"}.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {state === "damage-report" && damageStats && (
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
                    {damageStats.score} points · {damageStats.destroyedByKind.article +
                      damageStats.destroyedByKind.image +
                      damageStats.destroyedByKind.heading +
                      damageStats.destroyedByKind.text}{" "}
                    briques cassées sur {damageStats.total}
                  </p>
                </div>
                <div className="mt-5 flex justify-between gap-4 font-mono text-[10px] sm:text-xs">
                  <span>FACTURE {invoiceNumber}</span>
                  <span>{invoiceDate}</span>
                </div>
                <div className="mt-6 space-y-3">
                  {invoiceLines.length > 0 ? (
                    invoiceLines.map((line) => (
                      <div
                        key={line.description}
                        className="flex justify-between gap-5 border-b border-dashed border-[#441004]/20 pb-2 text-xs sm:text-sm"
                      >
                        <span>{line.description}</span>
                        <span className="shrink-0 font-mono">{formatCurrency(line.amount)}</span>
                      </div>
                    ))
                  ) : (
                    <p className="border-b border-dashed border-[#441004]/20 pb-2 text-center text-sm">
                      La galerie est intacte. Votre adresse a sauvé le musée !
                    </p>
                  )}
                </div>
                <div className="mt-5 flex justify-between border-t-2 border-[#441004] pt-4 font-mono text-sm font-bold sm:text-base">
                  <span>TOTAL À RÉGLER</span>
                  <span>{formatCurrency(total)}</span>
                </div>
                <div className="casse-stamp" aria-label="Simulation sans dégâts réels">
                  100 % fictif
                </div>
                <p className="mt-8 text-center text-[10px] italic text-[#441004]/60 sm:text-xs">
                  Aucun titre, visuel, contenu ou donnée n’a été modifié.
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
                <motion.div className="h-full bg-[#EFBB55]" animate={{ width: `${repairProgress}%` }} />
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
                initial={{ scale: reduceMotion ? 1 : 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 14 }}
                className="mx-auto grid h-16 w-16 place-items-center border border-[#79380B]/25 bg-[#FEE39F]"
              >
                <RotateCcw className="h-7 w-7 text-[#79380B]" />
              </motion.div>
              <h2 className="font-display mt-6 text-4xl font-semibold sm:text-5xl">
                Le Musée du Futur est intact.
              </h2>
              <p className="mt-3 text-sm text-[#441004]/65">
                Le contenu n’a jamais quitté la page. Bonne partie !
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
