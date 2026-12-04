"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Hammer, RotateCcw, X } from "lucide-react";

type GameState = "idle" | "launch-modal" | "playing" | "damage-report" | "repairing" | "restored";
type BrickKind = "article" | "image" | "heading" | "text";
type BrickType = "classic" | "armored" | "explosive" | "indestructible";
type PowerUpType = "multi" | "wide" | "magnet" | "piercing" | "laser";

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
  type: BrickType;
  hitsRemaining: number;
  maxHits: number;
  alive: boolean;
}

interface Ball {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  stuck: boolean;
  lastBrickHit: number | null;
  trail: Array<{ x: number; y: number }>;
}

interface PowerCapsule {
  id: number;
  x: number;
  y: number;
  vy: number;
  type: PowerUpType;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface Laser {
  x: number;
  y: number;
  vy: number;
}

interface Explosion {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface GameModel {
  width: number;
  height: number;
  bricks: Brick[];
  paddle: { x: number; width: number; height: number; y: number };
  balls: Ball[];
  capsules: PowerCapsule[];
  particles: Particle[];
  lasers: Laser[];
  explosions: Explosion[];
  effects: {
    wideUntil: number;
    magnetUntil: number;
    piercingUntil: number;
    laserUntil: number;
    lastLaserShotAt: number;
  };
  nextEntityId: number;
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
  powers?: PowerUpType[];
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

const brickTypeColors: Record<BrickType, string> = {
  classic: "#D56E3B",
  armored: "#8995A2",
  explosive: "#E45B43",
  indestructible: "#54545D",
};

const powerUpLabels: Record<PowerUpType, string> = {
  multi: "×3",
  wide: "RAQUETTE +",
  magnet: "AIMANT",
  piercing: "PERFORANTE",
  laser: "LASER",
};

const powerUpColors: Record<PowerUpType, string> = {
  multi: "#C084FC",
  wide: "#60A5FA",
  magnet: "#F472B6",
  piercing: "#F97316",
  laser: "#67E8F9",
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
  const stateById = new Map(
    existing.map((brick) => [
      brick.id,
      { alive: brick.alive, hitsRemaining: brick.hitsRemaining },
    ])
  );

  return sources.map((source, index) => {
    const type: BrickType =
      source.id % 17 === 0
        ? "indestructible"
        : source.id % 7 === 3
          ? "explosive"
          : source.id % 4 === 1
            ? "armored"
            : "classic";
    const maxHits =
      type === "armored" ? (source.id % 3 === 0 ? 3 : 2) : 1;
    return {
      ...source,
      x: margin + (index % columns) * (brickWidth + gap),
      y: 145 + Math.floor(index / columns) * 38,
      width: brickWidth,
      height: 29,
      type,
      hitsRemaining: stateById.get(source.id)?.hitsRemaining ?? maxHits,
      maxHits,
      alive: stateById.get(source.id)?.alive ?? true,
    };
  });
}

function countBreakableBricks(bricks: Brick[]) {
  return bricks.filter((brick) => brick.type !== "indestructible").length;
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
  const { width, height, bricks, balls, paddle, capsules, particles, lasers, explosions } = game;
  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#24100B");
  background.addColorStop(1, "#754118");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);

  context.textBaseline = "middle";
  context.font = "600 10px Manrope, sans-serif";
  bricks.forEach((brick) => {
    if (!brick.alive) return;
    context.fillStyle = brickTypeColors[brick.type];
    context.beginPath();
    context.roundRect(brick.x, brick.y, brick.width, brick.height, 4);
    context.fill();
    context.strokeStyle = "rgba(251, 245, 210, 0.6)";
    context.lineWidth = 1;
    context.stroke();
    context.fillStyle = "#2D1308";
    drawText(context, brick.label, brick.x + 6, brick.y + brick.height / 2, brick.width - 12);
    if (brick.type === "indestructible") {
      context.fillStyle = "rgba(255,255,255,0.75)";
      context.fillRect(brick.x + brick.width - 12, brick.y + 5, 5, 3);
      context.fillRect(brick.x + brick.width - 7, brick.y + 5, 3, 10);
    } else if (brick.type === "armored" && brick.hitsRemaining < brick.maxHits) {
      context.strokeStyle = "rgba(35, 18, 12, 0.9)";
      context.lineWidth = 2;
      context.beginPath();
      context.moveTo(brick.x + brick.width * 0.55, brick.y + 2);
      context.lineTo(brick.x + brick.width * 0.45, brick.y + brick.height * 0.48);
      context.lineTo(brick.x + brick.width * 0.66, brick.y + brick.height * 0.72);
      if (brick.hitsRemaining === 1 && brick.maxHits === 3) {
        context.lineTo(brick.x + brick.width * 0.56, brick.y + brick.height - 2);
      }
      context.stroke();
    } else if (brick.type === "explosive") {
      context.fillStyle = "#FFF1C2";
      context.font = "bold 12px Manrope, sans-serif";
      context.fillText("✦", brick.x + brick.width - 10, brick.y + 10);
    }
  });

  particles.forEach((particle) => {
    context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    context.fillStyle = particle.color;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
    context.fill();
  });
  context.globalAlpha = 1;

  explosions.forEach((explosion) => {
    const progress = 1 - explosion.life / explosion.maxLife;
    context.globalAlpha = Math.max(0, 1 - progress);
    context.strokeStyle = "#FFD166";
    context.lineWidth = 4;
    context.beginPath();
    context.arc(explosion.x, explosion.y, 12 + progress * 74, 0, Math.PI * 2);
    context.stroke();
  });
  context.globalAlpha = 1;

  lasers.forEach((laser) => {
    context.shadowColor = "#67E8F9";
    context.shadowBlur = 12;
    context.strokeStyle = "#CFFAFE";
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(laser.x, laser.y);
    context.lineTo(laser.x, laser.y + 15);
    context.stroke();
  });
  context.shadowBlur = 0;

  capsules.forEach((capsule) => {
    context.fillStyle = powerUpColors[capsule.type];
    context.beginPath();
    context.roundRect(capsule.x - 18, capsule.y - 9, 36, 18, 7);
    context.fill();
    context.fillStyle = "#24100B";
    context.font = "bold 9px Manrope, sans-serif";
    context.textAlign = "center";
    context.fillText(capsule.type === "multi" ? "×3" : capsule.type.slice(0, 2).toUpperCase(), capsule.x, capsule.y + 1);
    context.textAlign = "start";
  });

  balls.forEach((ball) => {
    ball.trail.forEach((point, index) => {
      context.globalAlpha = ((index + 1) / ball.trail.length) * 0.3;
      context.fillStyle = "#FEE39F";
      context.beginPath();
      context.arc(point.x, point.y, ball.radius * ((index + 1) / ball.trail.length), 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
    context.shadowColor = ball.stuck ? "#F472B6" : "#FEE39F";
    context.shadowBlur = 16;
    context.fillStyle = "#FBF5D2";
    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    context.fill();
  });
  context.shadowBlur = 0;
  context.textAlign = "start";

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
    const basePaddleWidth = Math.min(108, rect.width * 0.3);
    const createBall = (
      id: number,
      x: number,
      y: number,
      stuck = true
    ): Ball => ({
      id,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: 8,
      stuck,
      lastBrickHit: null,
      trail: [],
    });
    let model: GameModel = {
      width: rect.width,
      height: rect.height,
      bricks: layoutBricks(pendingSourcesRef.current, rect.width),
      paddle: {
        x: rect.width / 2 - basePaddleWidth / 2,
        width: basePaddleWidth,
        height: 15,
        y: rect.height - 70,
      },
      balls: [createBall(0, rect.width / 2, rect.height - 84)],
      capsules: [],
      particles: [],
      lasers: [],
      explosions: [],
      effects: {
        wideUntil: 0,
        magnetUntil: 0,
        piercingUntil: 0,
        laserUntil: 0,
        lastLaserShotAt: 0,
      },
      nextEntityId: 1,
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
      total: countBreakableBricks(model.bricks),
      launched: false,
    });

    let animationFrame = 0;
    let lastFrame = 0;
    let hudFrame = 0;

    function resizeCanvas() {
      const bounds = activeCanvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      activeCanvas.width = Math.round(bounds.width * pixelRatio);
      activeCanvas.height = Math.round(bounds.height * pixelRatio);
      activeContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      const baseWidth = Math.min(108, bounds.width * 0.3);
      const paddleWidth =
        performance.now() < model.effects.wideUntil
          ? Math.min(bounds.width * 0.7, baseWidth * 1.6)
          : baseWidth;
      model = {
        ...model,
        width: bounds.width,
        height: bounds.height,
        bricks: layoutBricks(pendingSourcesRef.current, bounds.width, model.bricks),
        paddle: {
          ...model.paddle,
          width: paddleWidth,
          x: Math.max(0, Math.min(bounds.width - paddleWidth, model.paddle.x)),
          y: bounds.height - 70,
        },
        balls: model.balls.map((ball) => ({
          ...ball,
          x: Math.max(ball.radius, Math.min(bounds.width - ball.radius, ball.x)),
          y: Math.min(bounds.height - ball.radius, ball.y),
        })),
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
    }

    function launchBalls() {
      if (model.finished) return;
      const attachedBalls = model.balls.filter((ball) => ball.stuck);
      if (attachedBalls.length === 0) return;
      model.launched = true;
      attachedBalls.forEach((ball, index) => {
        ball.stuck = false;
        ball.vx = (index - (attachedBalls.length - 1) / 2) * 90;
        ball.vy = -460;
      });
      setHud((current) => ({ ...current, launched: true }));
    }

    function onPointerDown(event: PointerEvent) {
      onPointerMove(event);
      launchBalls();
    }

    function onKeyDown(event: KeyboardEvent) {
      if (["ArrowLeft", "ArrowRight", " ", "a", "d", "A", "D"].includes(event.key)) {
        event.preventDefault();
      }
      if (event.key === " ") launchBalls();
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
        total: countBreakableBricks(model.bricks),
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

    function emitParticles(x: number, y: number, color: string, count: number) {
      for (let index = 0; index < count; index += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 45 + Math.random() * 155;
        model.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.3 + Math.random() * 0.45,
          maxLife: 0.75,
          color,
          size: 1.5 + Math.random() * 2.5,
        });
      }
    }

    function damageBrick(firstBrick: Brick) {
      const pending = [firstBrick];
      const affected = new Set<number>();

      while (pending.length > 0) {
        const brick = pending.pop();
        if (!brick || affected.has(brick.id) || !brick.alive) continue;
        affected.add(brick.id);
        const centerX = brick.x + brick.width / 2;
        const centerY = brick.y + brick.height / 2;
        emitParticles(
          centerX,
          centerY,
          brick.type === "indestructible" ? "#CBD5E1" : brickTypeColors[brick.type],
          brick.type === "indestructible" ? 5 : 12
        );
        if (brick.type === "indestructible") continue;

        brick.hitsRemaining -= 1;
        if (brick.hitsRemaining > 0) continue;

        brick.alive = false;
        model.hits.push(brick.kind);
        model.score +=
          brick.kind === "article" ? 300 : brick.kind === "image" ? 200 : 100;

        if (Math.random() < 0.2) {
          const powerUps: PowerUpType[] = [
            "multi",
            "wide",
            "magnet",
            "piercing",
            "laser",
          ];
          model.capsules.push({
            id: model.nextEntityId++,
            x: centerX,
            y: centerY,
            vy: 115,
            type: powerUps[Math.floor(Math.random() * powerUps.length)],
          });
        }

        if (brick.type === "explosive") {
          model.explosions.push({
            x: centerX,
            y: centerY,
            life: 0.42,
            maxLife: 0.42,
          });
          model.bricks.forEach((nearby) => {
            if (!nearby.alive || nearby.id === brick.id) return;
            const dx = nearby.x + nearby.width / 2 - centerX;
            const dy = nearby.y + nearby.height / 2 - centerY;
            if (Math.hypot(dx, dy) <= 112) pending.push(nearby);
          });
        }
      }
    }

    function collectPowerUp(type: PowerUpType, timestamp: number) {
      emitParticles(
        model.paddle.x + model.paddle.width / 2,
        model.paddle.y,
        powerUpColors[type],
        14
      );
      if (type === "multi") {
        const base = model.balls[0];
        if (base && model.balls.length < 3) {
          const speed = Math.max(460, Math.hypot(base.vx, base.vy));
          const angle = base.stuck ? -Math.PI / 2 : Math.atan2(base.vy, base.vx);
          while (model.balls.length < 3) {
            const offset = model.balls.length === 1 ? -0.45 : 0.45;
            const clone = createBall(
              model.nextEntityId++,
              base.x,
              base.y,
              base.stuck
            );
            if (!clone.stuck) {
              clone.vx = Math.cos(angle + offset) * speed;
              clone.vy = Math.sin(angle + offset) * speed;
            }
            model.balls.push(clone);
          }
        }
      } else if (type === "wide") {
        model.effects.wideUntil = timestamp + 10000;
      } else if (type === "magnet") {
        model.effects.magnetUntil = timestamp + 10000;
      } else if (type === "piercing") {
        model.effects.piercingUntil = timestamp + 9000;
      } else {
        model.effects.laserUntil = timestamp + 9000;
      }
    }

    function checkForWin() {
      if (
        model.bricks.every(
          (brick) => !brick.alive || brick.type === "indestructible"
        )
      ) {
        finishGame();
      }
    }

    function frame(timestamp: number) {
      const delta = Math.min((timestamp - (lastFrame || timestamp)) / 1000, 0.032);
      lastFrame = timestamp;

      const move = (pressedKeys.has("arrowleft") || pressedKeys.has("a") ? -1 : 0) +
        (pressedKeys.has("arrowright") || pressedKeys.has("d") ? 1 : 0);
      const baseWidth = Math.min(108, model.width * 0.3);
      const targetPaddleWidth =
        timestamp < model.effects.wideUntil
          ? Math.min(model.width * 0.7, baseWidth * 1.6)
          : baseWidth;
      if (model.paddle.width !== targetPaddleWidth) {
        const center = model.paddle.x + model.paddle.width / 2;
        model.paddle.width = targetPaddleWidth;
        model.paddle.x = Math.max(
          0,
          Math.min(model.width - targetPaddleWidth, center - targetPaddleWidth / 2)
        );
      }
      model.paddle.x = Math.max(
        0,
        Math.min(model.width - model.paddle.width, model.paddle.x + move * 520 * delta)
      );
      const stuckBalls = model.balls.filter((ball) => ball.stuck);
      stuckBalls.forEach((ball, index) => {
        ball.x =
          model.paddle.x +
          model.paddle.width / 2 +
          (index - (stuckBalls.length - 1) / 2) * 12;
        ball.y = model.paddle.y - ball.radius - 2;
      });

      if (
        timestamp < model.effects.laserUntil &&
        timestamp - model.effects.lastLaserShotAt >= 500
      ) {
        model.effects.lastLaserShotAt = timestamp;
        model.lasers.push(
          { x: model.paddle.x + model.paddle.width * 0.28, y: model.paddle.y, vy: -620 },
          { x: model.paddle.x + model.paddle.width * 0.72, y: model.paddle.y, vy: -620 }
        );
      }

      model.lasers = model.lasers.filter((laser) => {
        laser.y += laser.vy * delta;
        const target = model.bricks.find(
          (brick) =>
            brick.alive &&
            laser.x >= brick.x &&
            laser.x <= brick.x + brick.width &&
            laser.y >= brick.y &&
            laser.y <= brick.y + brick.height
        );
        if (target) {
          damageBrick(target);
          checkForWin();
          return false;
        }
        return laser.y > 0;
      });

      model.capsules = model.capsules.filter((capsule) => {
        capsule.y += capsule.vy * delta;
        const caught =
          capsule.y + 9 >= model.paddle.y &&
          capsule.y - 9 <= model.paddle.y + model.paddle.height &&
          capsule.x >= model.paddle.x - 18 &&
          capsule.x <= model.paddle.x + model.paddle.width + 18;
        if (caught) {
          collectPowerUp(capsule.type, timestamp);
          return false;
        }
        return capsule.y < model.height + 16;
      });

      const lostBallIds = new Set<number>();
      for (const ball of model.balls) {
        if (model.finished || ball.stuck) continue;
        const previousX = ball.x;
        const previousY = ball.y;
        ball.trail.push({ x: ball.x, y: ball.y });
        if (ball.trail.length > 9) ball.trail.shift();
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

        if (ball.y - ball.radius > model.height) {
          lostBallIds.add(ball.id);
          continue;
        }

        if (
          ball.vy > 0 &&
          ball.y + ball.radius >= model.paddle.y &&
          ball.y - ball.radius <= model.paddle.y + model.paddle.height &&
          ball.x >= model.paddle.x &&
          ball.x <= model.paddle.x + model.paddle.width
        ) {
          if (timestamp < model.effects.magnetUntil) {
            ball.stuck = true;
            ball.vx = 0;
            ball.vy = 0;
          } else {
            const hitOffset =
              (ball.x - (model.paddle.x + model.paddle.width / 2)) /
              (model.paddle.width / 2);
            const speed = Math.min(620, Math.hypot(ball.vx, ball.vy) * 1.025);
            ball.vx = hitOffset * speed * 0.82;
            ball.vy = -Math.sqrt(speed * speed - ball.vx * ball.vx);
            ball.y = model.paddle.y - ball.radius - 1;
          }
        }

        if (model.finished) break;
        const overlappingBricks = model.bricks.filter(
          (brick) =>
            brick.alive &&
            ball.x + ball.radius >= brick.x &&
            ball.x - ball.radius <= brick.x + brick.width &&
            ball.y + ball.radius >= brick.y &&
            ball.y - ball.radius <= brick.y + brick.height
        );
        if (
          ball.lastBrickHit !== null &&
          !overlappingBricks.some((brick) => brick.id === ball.lastBrickHit)
        ) {
          ball.lastBrickHit = null;
        }
        const brick = overlappingBricks.find(
          (item) => item.id !== ball.lastBrickHit
        );
        if (brick) {
          ball.lastBrickHit = brick.id;
          damageBrick(brick);
          const enteredFromSide =
            previousX + ball.radius <= brick.x ||
            previousX - ball.radius >= brick.x + brick.width;
          const enteredFromVerticalSide =
            previousY + ball.radius <= brick.y ||
            previousY - ball.radius >= brick.y + brick.height;
          const horizontalOverlap =
            Math.abs(ball.x - (brick.x + brick.width / 2)) / brick.width;
          const verticalOverlap =
            Math.abs(ball.y - (brick.y + brick.height / 2)) / brick.height;
          if (
            timestamp >= model.effects.piercingUntil &&
            (enteredFromSide ||
              enteredFromVerticalSide ||
              horizontalOverlap > verticalOverlap)
          ) {
            if (enteredFromSide || (!enteredFromVerticalSide && horizontalOverlap > verticalOverlap)) {
              ball.vx *= -1;
            } else {
              ball.vy *= -1;
            }
          }
          checkForWin();
        }
      }

      if (lostBallIds.size > 0) {
        model.balls = model.balls.filter((ball) => !lostBallIds.has(ball.id));
      }
      if (model.balls.length === 0 && model.launched && !model.finished) {
        model.lives -= 1;
        if (model.lives === 0) {
          finishGame();
        } else {
          model.launched = false;
          model.balls = [
            createBall(
              model.nextEntityId++,
              model.paddle.x + model.paddle.width / 2,
              model.paddle.y - 10
            ),
          ];
        }
      }

      model.particles = model.particles.filter((particle) => {
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.vy += 120 * delta;
        particle.life -= delta;
        return particle.life > 0;
      });
      model.explosions = model.explosions.filter((explosion) => {
        explosion.life -= delta;
        return explosion.life > 0;
      });

      if (model.finished) return;
      drawGame(activeContext, model);
      if (hudFrame++ % 8 === 0) {
        const powers: PowerUpType[] = [];
        if (model.balls.length > 1) powers.push("multi");
        if (timestamp < model.effects.wideUntil) powers.push("wide");
        if (timestamp < model.effects.magnetUntil) powers.push("magnet");
        if (timestamp < model.effects.piercingUntil) powers.push("piercing");
        if (timestamp < model.effects.laserUntil) powers.push("laser");
        setHud({
          score: model.score,
          lives: model.lives,
          destroyed: model.hits.length,
          total: countBreakableBricks(model.bricks),
          launched: model.launched,
          powers,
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
              <p className="mt-3 text-xs leading-5 text-[#441004]/70">
                Briques classiques, blindées, explosives et indestructibles.
                Attrapez les capsules ×3, raquette élargie, aimant, perforation
                et laser.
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
                <div className="mt-3 flex max-w-xl flex-wrap gap-x-3 gap-y-1 text-[9px] font-semibold text-[#FBF5D2]/80 sm:text-[10px]">
                  <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#D56E3B]" />Classique · 1 coup</span>
                  <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#8995A2]" />Blindée · 2–3 coups</span>
                  <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#E45B43]" />Explosive</span>
                  <span><i className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#54545D]" />Indestructible</span>
                </div>
              </div>
              <div className="text-right">
                <div className="flex gap-4 font-mono text-xs font-bold sm:gap-6 sm:text-sm">
                  <span>POINTS {hud.score}</span>
                  <span>VIES {"♥".repeat(hud.lives)}{"♡".repeat(3 - hud.lives)}</span>
                  <span>BRIQUES {hud.destroyed}/{hud.total}</span>
                </div>
                {hud.powers && hud.powers.length > 0 && (
                  <p className="mt-2 font-mono text-[9px] font-bold text-[#67E8F9] sm:text-[10px]">
                    ACTIFS · {hud.powers.map((power) => powerUpLabels[power]).join(" · ")}
                  </p>
                )}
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
                  if (game && !game.finished) {
                    const attachedBalls = game.balls.filter((ball) => ball.stuck);
                    if (attachedBalls.length > 0) {
                      game.launched = true;
                      attachedBalls.forEach((ball, index) => {
                        ball.stuck = false;
                        ball.vx = (index - (attachedBalls.length - 1) / 2) * 90;
                        ball.vy = -460;
                      });
                      setHud((current) => ({ ...current, launched: true }));
                    }
                  }
                }}
                className="pointer-events-auto border border-[#FEE39F]/60 bg-[#441004]/80 px-4 py-2 text-[#FEE39F] hover:bg-[#79380B]"
              >
                {hud.launched ? "LANCER LA BALLE AIMANTÉE" : "LANCER LA BALLE"}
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
