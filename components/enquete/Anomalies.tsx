"use client";

/* ==========================================================================
   ENQUÊTE TEMPORELLE — 6 anomalies PUREMENT VISUELLES
   Aucune ne repose sur un texte : il faut regarder les images, la lumière,
   le mouvement. Quand la faille est refermée, chacune redevient normale.
   ========================================================================== */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnomalieZone, useEnquete } from "./EnqueteContext";

/* -------------------------------------------------------------------------- */
/*  n°1 — Le sablier qui remonte  (décor du Hero)                            */
/*  Le filet de sable monte : le bulbe du haut se remplit, celui du bas se   */
/*  vide.                                                                     */
/* -------------------------------------------------------------------------- */
export function AnomalieSablier({ size = 64, className = "" }: { size?: number; className?: string }) {
  const { repaired } = useEnquete();
  return (
    <AnomalieZone id="sablier" className={`inline-block ${className}`}>
      <svg width={size} height={size * 1.5} viewBox="0 0 60 90" aria-hidden className={`block ${repaired ? "sab-normal" : "sab-inverse"}`}>
        <defs>
          <clipPath id="sab-haut">
            <path d="M15 10 C15 33 28 38 28 45 L32 45 C32 38 45 33 45 10 Z" />
          </clipPath>
          <clipPath id="sab-bas">
            <path d="M28 45 C28 52 15 57 15 80 L45 80 C45 57 32 52 32 45 Z" />
          </clipPath>
        </defs>
        <rect x="8" y="80" width="44" height="6" rx="2" fill="#79380B" />
        <rect x="8" y="4" width="44" height="6" rx="2" fill="#79380B" />
        <rect x="9" y="10" width="3" height="70" fill="#AD6D15" />
        <rect x="48" y="10" width="3" height="70" fill="#AD6D15" />
        <g clipPath="url(#sab-haut)">
          <rect className="sab-top" x="10" y="14" width="40" height="31" fill="#e3b04b" />
        </g>
        <g clipPath="url(#sab-bas)">
          <rect className="sab-bot" x="10" y="56" width="40" height="24" fill="#e3b04b" />
        </g>
        <line className="sab-stream" x1="30" y1="44" x2="30" y2="78" stroke="#d29a35" strokeWidth="1.6" strokeDasharray="2 3" />
        <path
          d="M15 10 C15 33 28 38 28 45 C28 52 15 57 15 80 H45 C45 57 32 52 32 45 C32 38 45 33 45 10 Z"
          fill="rgba(255,255,255,0.22)"
          stroke="#79380B"
          strokeWidth="1.4"
        />
        <path d="M19 14 C19 28 24 34 26 38" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.5" fill="none" />
      </svg>
    </AnomalieZone>
  );
}

/* -------------------------------------------------------------------------- */
/*  n°2 — L'horloge à rebours  (pied de page)                                 */
/*  Horloge à aiguilles : la trotteuse tourne dans le sens inverse.           */
/* -------------------------------------------------------------------------- */
export function AnomalieHorloge({ size = 72, className = "" }: { size?: number; className?: string }) {
  const { repaired } = useEnquete();
  const [t, setT] = useState<number | null>(null);

  useEffect(() => {
    const ancre = Date.now();
    const tick = () => {
      const now = Date.now();
      setT(repaired ? now : ancre - (now - ancre)); // le temps s'écoule à rebours
    };
    const first = setTimeout(tick, 0);
    const iv = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(iv);
    };
  }, [repaired]);

  let s = 0;
  let m = 0;
  let h = 0;
  if (t !== null) {
    const d = new Date(t);
    s = d.getSeconds();
    m = d.getMinutes() + s / 60;
    h = (d.getHours() % 12) + m / 60;
  }

  return (
    <AnomalieZone id="horloge" className={`inline-block rounded-full ${className}`}>
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Horloge du musée" className="block">
        <circle cx="50" cy="50" r="47" fill="#FBF5D2" stroke="#AD6D15" strokeWidth="3" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="50"
            y1={i % 3 === 0 ? 8 : 10}
            x2="50"
            y2="16"
            stroke="#441004"
            strokeWidth={i % 3 === 0 ? 3 : 1.5}
            transform={`rotate(${i * 30} 50 50)`}
          />
        ))}
        {t !== null && (
          <>
            <line x1="50" y1="50" x2="50" y2="29" stroke="#441004" strokeWidth="4" strokeLinecap="round" transform={`rotate(${h * 30} 50 50)`} />
            <line x1="50" y1="50" x2="50" y2="17" stroke="#441004" strokeWidth="2.6" strokeLinecap="round" transform={`rotate(${m * 6} 50 50)`} />
            <line x1="50" y1="58" x2="50" y2="13" stroke="#8B1E16" strokeWidth="1.2" strokeLinecap="round" transform={`rotate(${s * 6} 50 50)`} />
          </>
        )}
        <circle cx="50" cy="50" r="3" fill="#8B1E16" />
      </svg>
    </AnomalieZone>
  );
}

/* -------------------------------------------------------------------------- */
/*  n°3 — L'ombre rebelle  (illustration martienne)                           */
/*  Soleil à gauche, ombres des rochers à droite… celle du rover à gauche.    */
/* -------------------------------------------------------------------------- */
function Rocher({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <ellipse cx={x + r * 1.1} cy={y + r * 0.55} rx={r * 1.5} ry={r * 0.32} fill="#5a2310" opacity="0.45" />
      <path d={`M${x - r} ${y + r * 0.5} Q${x - r * 0.8} ${y - r * 0.7} ${x} ${y - r * 0.8} Q${x + r * 0.9} ${y - r * 0.5} ${x + r} ${y + r * 0.5} Z`} fill="#9c4a26" />
      <path d={`M${x - r} ${y + r * 0.5} Q${x - r * 0.8} ${y - r * 0.7} ${x} ${y - r * 0.8} L${x - r * 0.2} ${y + r * 0.5} Z`} fill="#c56a3c" />
    </g>
  );
}

export function AnomalieOmbre({ className = "" }: { className?: string }) {
  const { repaired } = useEnquete();
  const ombre = repaired ? 56 : -56;
  return (
    <AnomalieZone id="ombre" as="div" className={`block ${className}`}>
      <svg viewBox="0 0 480 270" role="img" aria-label="Un rover sur Mars au bord d'un cratère" className="block h-auto w-full rounded-sm">
        <defs>
          <linearGradient id="enq-ciel" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f4d3a0" />
            <stop offset="1" stopColor="#e7a06a" />
          </linearGradient>
          <radialGradient id="enq-soleil">
            <stop offset="0" stopColor="#fffbe8" />
            <stop offset="0.45" stopColor="#fff1c4" stopOpacity="0.9" />
            <stop offset="1" stopColor="#fff1c4" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="enq-sol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c8693b" />
            <stop offset="1" stopColor="#8f3f1d" />
          </linearGradient>
        </defs>
        <rect width="480" height="270" fill="url(#enq-ciel)" />
        <circle cx="66" cy="58" r="46" fill="url(#enq-soleil)" />
        <circle cx="66" cy="58" r="13" fill="#fffdf2" />
        <path d="M0 150 Q70 128 140 142 T290 134 T480 146 V170 H0 Z" fill="#d9915f" />
        <path d="M0 168 Q120 150 230 162 T480 158 V270 H0 Z" fill="url(#enq-sol)" />
        <ellipse cx="370" cy="186" rx="70" ry="9" fill="#7a3417" opacity="0.5" />
        <Rocher x={312} y={212} r={13} />
        <Rocher x={418} y={232} r={18} />
        <Rocher x={110} y={238} r={10} />
        <ellipse cx={210 + ombre} cy="238" rx="66" ry="8" fill="#5a2310" opacity="0.45" />
        <g>
          <rect x="168" y="196" width="88" height="22" rx="3" fill="#e9e2d0" />
          <rect x="168" y="196" width="88" height="6" rx="2" fill="#fffaf0" />
          <rect x="160" y="190" width="104" height="7" rx="2" fill="#4b4f6b" />
          <rect x="232" y="160" width="5" height="32" fill="#cfc6b2" />
          <rect x="224" y="152" width="22" height="11" rx="2" fill="#e9e2d0" />
          <rect x="226" y="154" width="7" height="7" rx="1.5" fill="#2b2f45" />
          {[176, 210, 244].map((x) => (
            <g key={x}>
              <circle cx={x} cy="228" r="11" fill="#2f2a2a" />
              <circle cx={x} cy="228" r="4" fill="#8d8478" />
            </g>
          ))}
        </g>
      </svg>
    </AnomalieZone>
  );
}

/* -------------------------------------------------------------------------- */
/*  n°4 — Le reflet en retard  (illustration de lancement)                    */
/*  La fusée a décollé, mais dans le lac son reflet est resté sur le pas      */
/*  de tir.                                                                    */
/* -------------------------------------------------------------------------- */
function Fusee({ x, base, vol }: { x: number; base: number; vol: boolean }) {
  return (
    <g>
      {vol && (
        <>
          <path d={`M${x - 5} ${base + 2} Q${x} ${base + 40} ${x - 14} ${base + 90} L${x + 14} ${base + 90} Q${x} ${base + 40} ${x + 5} ${base + 2} Z`} fill="#f6e7d0" opacity="0.55" />
          <ellipse className="enq-flamme" cx={x} cy={base + 9} rx="5" ry="11" fill="#ffb347" />
          <ellipse className="enq-flamme" cx={x} cy={base + 6} rx="2.6" ry="6" fill="#fff4c2" />
        </>
      )}
      <path d={`M${x} ${base - 58} Q${x + 8} ${base - 46} ${x + 7} ${base - 38} L${x - 7} ${base - 38} Q${x - 8} ${base - 46} ${x} ${base - 58} Z`} fill="#8B1E16" />
      <rect x={x - 7} y={base - 38} width="14" height="38" fill="#f4efe4" />
      <rect x={x - 7} y={base - 26} width="14" height="3" fill="#8B1E16" />
      <path d={`M${x - 7} ${base - 10} L${x - 14} ${base} L${x - 7} ${base} Z M${x + 7} ${base - 10} L${x + 14} ${base} L${x + 7} ${base} Z`} fill="#79380B" />
    </g>
  );
}

function Decor({ fuseeBase, vol }: { fuseeBase: number; vol: boolean }) {
  return (
    <g>
      <path d="M0 170 L0 140 Q60 120 120 138 T240 132 T360 140 T480 128 V170 Z" fill="#3a2440" />
      <rect x="268" y="96" width="6" height="74" fill="#5b4a57" />
      {[104, 120, 136, 152].map((y) => (
        <rect key={y} x="268" y={y} width="20" height="2" fill="#5b4a57" />
      ))}
      <rect x="280" y="166" width="40" height="4" fill="#5b4a57" />
      <Fusee x={300} base={fuseeBase} vol={vol} />
    </g>
  );
}

export function AnomalieReflet({ className = "" }: { className?: string }) {
  const { repaired } = useEnquete();
  const enVol = 70; // base de la fusée en vol
  const auSol = 166; // base de la fusée sur le pas de tir
  return (
    <AnomalieZone id="reflet" as="div" className={`block ${className}`}>
      <svg viewBox="0 0 480 300" role="img" aria-label="Lancement d'une fusée au crépuscule, au bord d'un lac" className="block h-auto w-full rounded-sm">
        <defs>
          <linearGradient id="enq-crep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2b1d3d" />
            <stop offset="0.65" stopColor="#a0506a" />
            <stop offset="1" stopColor="#f0a36b" />
          </linearGradient>
          <linearGradient id="enq-lac" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a3550" />
            <stop offset="1" stopColor="#1d1630" />
          </linearGradient>
          <clipPath id="enq-eau">
            <rect x="0" y="170" width="480" height="130" />
          </clipPath>
        </defs>
        <rect width="480" height="170" fill="url(#enq-crep)" />
        {[
          [40, 30], [92, 58], [150, 22], [210, 44], [380, 26], [430, 60], [350, 70],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.1" fill="#fff" opacity="0.8" />
        ))}
        <Decor fuseeBase={enVol} vol />
        <rect y="170" width="480" height="130" fill="url(#enq-lac)" />
        <g clipPath="url(#enq-eau)" opacity="0.5">
          <g transform="translate(0 340) scale(1 -1)">
            <rect width="480" height="170" fill="url(#enq-crep)" opacity="0.6" />
            <Decor fuseeBase={repaired ? enVol : auSol} vol={repaired} />
          </g>
        </g>
        {[184, 198, 214, 232, 254, 278].map((y, i) => (
          <rect key={y} x={30 + i * 22} y={y} width={420 - i * 40} height="1.2" fill="#fff" opacity="0.12" />
        ))}
      </svg>
    </AnomalieZone>
  );
}

/* -------------------------------------------------------------------------- */
/*  n°5 — La carte à contre-jour  (grille d'expositions)                      */
/*  Toutes les cartes ont leur ombre en bas à droite et montent au survol.    */
/*  Celle-ci a son ombre en haut à gauche et s'enfonce au survol.             */
/*  👉 Donner CARTE_NORMALE aux cartes voisines pour que le contraste existe. */
/* -------------------------------------------------------------------------- */
export const CARTE_NORMALE =
  "shadow-[8px_10px_22px_rgba(68,16,4,0.14)] transition-transform duration-300 hover:-translate-y-1";

export function AnomalieCarte({ children, className = "" }: { children: ReactNode; className?: string }) {
  const { repaired } = useEnquete();
  const style = repaired
    ? "shadow-[8px_10px_22px_rgba(68,16,4,0.14)] hover:-translate-y-1"
    : "shadow-[-8px_-10px_22px_rgba(68,16,4,0.14)] hover:translate-y-1";
  return (
    <AnomalieZone id="carte" as="div" className={`block transition-transform duration-300 ${style} ${className}`}>
      {children}
    </AnomalieZone>
  );
}

/* -------------------------------------------------------------------------- */
/*  n°6 — Le casque qui observe  (combinaison spatiale)                       */
/*  Le reflet de la visière suit le curseur, comme un regard.                 */
/* -------------------------------------------------------------------------- */
export function AnomalieCasque({ className = "" }: { className?: string }) {
  const { repaired } = useEnquete();
  const ref = useRef<SVGSVGElement>(null);
  const [off, setOff] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (repaired) return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height * 0.42;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const d = Math.max(1, Math.hypot(dx, dy));
        const k = Math.min(1, d / 400) * 14; // décalage max 14 px dans le dessin
        setOff({ x: (dx / d) * k, y: (dy / d) * k });
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [repaired]);

  const o = repaired ? { x: 0, y: 0 } : off;

  return (
    <AnomalieZone id="casque" as="div" className={`block ${className}`}>
      <svg ref={ref} viewBox="0 0 320 340" role="img" aria-label="Casque de combinaison spatiale" className="block h-auto w-full rounded-sm">
        <defs>
          <radialGradient id="enq-fond" cx="0.5" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#f6ead0" />
            <stop offset="1" stopColor="#dcc39a" />
          </radialGradient>
          <linearGradient id="enq-visiere" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3b4c7c" />
            <stop offset="0.55" stopColor="#1c2440" />
            <stop offset="1" stopColor="#0e1222" />
          </linearGradient>
          <clipPath id="enq-vis-clip">
            <ellipse cx="160" cy="146" rx="70" ry="58" />
          </clipPath>
        </defs>
        <rect width="320" height="340" fill="url(#enq-fond)" />
        <ellipse cx="160" cy="330" rx="150" ry="20" fill="#b89a6a" opacity="0.35" />
        <path d="M40 340 Q48 250 120 236 L200 236 Q272 250 280 340 Z" fill="#efe9dc" />
        <path d="M40 340 Q48 250 120 236 L132 236 Q80 262 74 340 Z" fill="#fffdf6" />
        <rect x="128" y="262" width="64" height="40" rx="6" fill="#d9d2c2" />
        <circle cx="146" cy="282" r="5" fill="#8B1E16" />
        <circle cx="174" cy="282" r="5" fill="#AD6D15" />
        <rect x="112" y="222" width="96" height="22" rx="8" fill="#cfc7b6" />
        <circle cx="160" cy="146" r="96" fill="#f7f3ea" />
        <circle cx="160" cy="146" r="96" fill="none" stroke="#d6cdb9" strokeWidth="4" />
        <path d="M70 120 A96 96 0 0 1 120 60" stroke="#fff" strokeWidth="8" strokeLinecap="round" fill="none" opacity="0.8" />
        <ellipse cx="160" cy="146" rx="76" ry="64" fill="#cfc7b6" />
        <ellipse cx="160" cy="146" rx="70" ry="58" fill="url(#enq-visiere)" />
        <g clipPath="url(#enq-vis-clip)">
          <g transform={`translate(${o.x} ${o.y})`} style={{ transition: "transform 0.25s ease-out" }}>
            <ellipse cx="132" cy="118" rx="26" ry="12" fill="#fff" opacity="0.35" transform="rotate(-24 132 118)" />
            <circle cx="186" cy="170" r="3.2" fill="#ffd9a0" opacity="0.85" />
            <rect x="196" y="160" width="10" height="16" rx="1.5" fill="#ffd9a0" opacity="0.4" />
          </g>
        </g>
      </svg>
    </AnomalieZone>
  );
}
