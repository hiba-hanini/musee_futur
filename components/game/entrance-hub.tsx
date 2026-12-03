"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Compass, Sparkles } from "lucide-react";
import type { TimelineMilestone } from "@/types/museum";

interface EntranceHubProps {
  milestones: TimelineMilestone[];
  totalExhibitions: number;
  totalArtifacts: number;
  totalDocuments: number;
}

export function EntranceHub({
  milestones,
  totalExhibitions,
  totalArtifacts,
  totalDocuments,
}: EntranceHubProps) {
  const router = useRouter();
  const [hoveredDoor, setHoveredDoor] = React.useState<"guided" | "explore" | null>(
    null
  );
  const [activeYearIndex, setActiveYearIndex] = React.useState(3);
  const [portalTransition, setPortalTransition] = React.useState<
    "guided" | "explore" | null
  >(null);

  const years =
    milestones.length > 0
      ? milestones.map((m) => ({
          label: `${m.year_start}`,
          period: m.period_code,
          title: m.title,
          speculative: m.is_speculative,
        }))
      : [
          { label: "2006", period: "2006-2010", title: "Beginnings", speculative: false },
          { label: "2016", period: "2016-2020", title: "Everyday AI", speculative: false },
          { label: "2026", period: "2026-2030", title: "Intelligent Society", speculative: true },
          { label: "2046", period: "2041-2046", title: "Imagining the Future", speculative: true },
        ];

  const safeIndex = Math.min(activeYearIndex, years.length - 1);
  const activeEra = years[safeIndex];

  function enterPortal(mode: "guided" | "explore") {
    setPortalTransition(mode);
    setTimeout(() => {
      router.push(mode === "guided" ? "/guided" : "/explore");
    }, 520);
  }

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] flex-col justify-between bg-white">
      {/* Portal Transition Overlay */}
      <AnimatePresence>
        {portalTransition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 text-white"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.6, 1.15, 1.5], opacity: [0, 1, 0.9] }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className={`h-44 w-44 rounded-full border-2 ${
                portalTransition === "guided"
                  ? "border-[#007A7C]"
                  : "border-[#FFDB7D]"
              }`}
            />
            <p className="font-louvre-label mt-6 text-xs tracking-[0.28em] text-[#FFDB7D] uppercase">
              {portalTransition === "guided"
                ? "Calibration temporelle • 2006 → 2046"
                : "Ouverture de la carte spatiale du musée"}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Louvre Black Hero & Interactive 2006–2046 Timeline */}
      <section className="relative z-10 border-b border-[#222222] bg-black px-4 py-12 text-white sm:px-6 lg:px-8 lg:py-16">
        <div className="mx-auto w-full max-w-6xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <div className="font-louvre-label inline-flex items-center gap-2 rounded-full border border-[#333333] bg-[#1A1A1A] px-4 py-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#FFDB7D] uppercase">
              <Sparkles className="h-3.5 w-3.5 text-[#FFDB7D]" />
              <span>40 Years of Innovation &amp; Imagination</span>
            </div>

            <h1 className="font-display text-5xl font-normal tracking-tight text-white sm:text-6xl lg:text-7xl">
              MUSEUM{" "}
              <span className="italic text-[#FFDB7D]">
                2006–2046
              </span>
            </h1>
          </motion.div>

          {/* Interactive Visual Timeline Bar 2006 -> 2046 */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12 }}
            className="mx-auto mt-8 max-w-4xl border border-[#2A2A2A] bg-[#111111] px-5 py-4"
          >
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
              {years.map((item, idx) => {
                const active = idx === safeIndex;
                return (
                  <button
                    key={item.period}
                    type="button"
                    onMouseEnter={() => setActiveYearIndex(idx)}
                    onFocus={() => setActiveYearIndex(idx)}
                    onClick={() => setActiveYearIndex(idx)}
                    className={`group relative flex shrink-0 cursor-pointer flex-col items-center px-3 py-1.5 transition-colors ${
                      active
                        ? "bg-[#1A1A1A] text-white"
                        : "text-[#8A8A8A] hover:text-white"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full transition-transform ${
                        active
                          ? item.speculative
                            ? "scale-125 bg-[#FFDB7D]"
                            : "scale-125 bg-[#1BA39C]"
                          : "bg-[#444444]"
                      }`}
                    />
                    <span className="font-louvre-label mt-1.5 text-[11px] font-semibold tracking-wider">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            {activeEra && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#262626] pt-3 text-left text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="font-louvre-label text-[11px] font-semibold tracking-wider text-[#1BA39C]">
                    {activeEra.period}
                  </span>
                  <span className="font-display text-base text-white">
                    {activeEra.title}
                  </span>
                </div>
                <span
                  className={`font-louvre-label rounded-full border px-3 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase ${
                    activeEra.speculative
                      ? "border-[#C5A059]/60 bg-[#1A1A1A] text-[#FFDB7D]"
                      : "border-[#007A7C] bg-[#007A7C]/20 text-[#1BA39C]"
                  }`}
                >
                  {activeEra.speculative
                    ? "Scénario spéculatif"
                    : "Fait documenté"}
                </span>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* THE TWO ARCHITECTURAL DOORS / PORTALS */}
      <section className="relative z-10 mx-auto my-10 grid w-full max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8">
        {/* DOOR 1 — CHRONOLOGICAL PORTAL (GUIDED JOURNEY) */}
        <motion.button
          type="button"
          onClick={() => enterPortal("guided")}
          onMouseEnter={() => setHoveredDoor("guided")}
          onMouseLeave={() => setHoveredDoor(null)}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          whileHover={{ y: -3 }}
          className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-none border bg-[#F6F6F6] p-8 text-left transition-all duration-300 sm:p-10 ${
            hoveredDoor === "explore"
              ? "border-[#E5E5E5] opacity-75"
              : "border-[#E5E5E5] hover:border-black"
          }`}
        >
          {/* Architectural Concentric Geometry */}
          <div className="pointer-events-none absolute -top-10 -right-10 h-56 w-56 opacity-20 transition-transform duration-700 group-hover:scale-105">
            <motion.svg
              viewBox="0 0 240 240"
              className="h-full w-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                stroke="#007A7C"
                strokeWidth="1.2"
                strokeDasharray="8 8"
              />
              <circle
                cx="120"
                cy="120"
                r="76"
                fill="none"
                stroke="#000000"
                strokeWidth="1.2"
                strokeDasharray="18 10"
              />
              <circle
                cx="120"
                cy="120"
                r="46"
                fill="none"
                stroke="#C5A059"
                strokeWidth="1.2"
              />
            </motion.svg>
          </div>

          <div className="relative space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-louvre-label inline-flex items-center gap-2 rounded-full border border-[#007A7C]/35 bg-[#EEF7F7] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#005F61] uppercase">
                <Clock className="h-3.5 w-3.5" />
                Door 01 • Chronological Portal
              </span>
              <span className="font-louvre-label text-xs font-medium text-[#5A5A5A]">
                2006 → 2046
              </span>
            </div>

            <div>
              <h2 className="font-display text-3xl font-normal tracking-tight text-black transition-colors group-hover:text-[#007A7C] sm:text-4xl">
                TAKE THE GUIDED JOURNEY
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#333333] sm:text-base">
                Let time unfold. Discover 40 years of innovation,
                transformation and imagination.
              </p>
            </div>
          </div>

          <div className="relative mt-8 flex items-center justify-between border-t border-[#E5E5E5] pt-5">
            <div className="font-louvre-label flex items-center gap-3 text-[10px] font-medium tracking-wider text-[#5A5A5A] uppercase">
              <span>8 Ères cinématiques</span>
              <span>•</span>
              <span>Lecture auto</span>
            </div>
            <span className="font-louvre-label inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors group-hover:bg-[#007A7C]">
              Enter Timeflow
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </motion.button>

        {/* DOOR 2 — OPEN FUTURISTIC GATEWAY (FREE EXPLORATION) */}
        <motion.button
          type="button"
          onClick={() => enterPortal("explore")}
          onMouseEnter={() => setHoveredDoor("explore")}
          onMouseLeave={() => setHoveredDoor(null)}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
          whileHover={{ y: -3 }}
          className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-none border bg-white p-8 text-left transition-all duration-300 sm:p-10 ${
            hoveredDoor === "guided"
              ? "border-[#E5E5E5] opacity-75"
              : "border-[#E5E5E5] hover:border-black"
          }`}
        >
          {/* Architectural Spatial Gateway Geometry */}
          <div className="pointer-events-none absolute -top-6 -right-6 h-56 w-56 opacity-20 transition-transform duration-700 group-hover:scale-105">
            <svg viewBox="0 0 240 240" className="h-full w-full" fill="none">
              <polygon
                points="120,20 215,75 215,175 120,220 25,175 25,75"
                stroke="#000000"
                strokeWidth="1.2"
              />
              <polygon
                points="120,46 190,88 190,162 120,196 50,162 50,88"
                stroke="#007A7C"
                strokeWidth="1.2"
              />
              <polygon
                points="120,76 160,100 160,145 120,168 80,145 80,100"
                stroke="#C5A059"
                strokeWidth="1.2"
              />
            </svg>
          </div>

          <div className="relative space-y-5">
            <div className="flex items-center justify-between">
              <span className="font-louvre-label inline-flex items-center gap-2 rounded-full border border-[#C5A059]/60 bg-[#FAF4E6] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#7A5610] uppercase">
                <Compass className="h-3.5 w-3.5" />
                Door 02 • Open Gateway
              </span>
              <span className="font-louvre-label text-xs font-medium text-[#5A5A5A]">
                {totalExhibitions} Zones
              </span>
            </div>

            <div>
              <h2 className="font-display text-3xl font-normal tracking-tight text-black transition-colors group-hover:text-[#007A7C] sm:text-4xl">
                ENTER EXPLORATION MODE
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#333333] sm:text-base">
                Your journey. Your choices. Explore the museum at your own pace.
              </p>
            </div>
          </div>

          <div className="relative mt-8 flex items-center justify-between border-t border-[#E5E5E5] pt-5">
            <div className="font-louvre-label flex items-center gap-3 text-[10px] font-medium tracking-wider text-[#5A5A5A] uppercase">
              <span>Carte interactive</span>
              <span>•</span>
              <span>Cartes &amp; Journal</span>
            </div>
            <span className="font-louvre-label inline-flex items-center gap-2 rounded-full bg-[#007A7C] px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors group-hover:bg-[#005F61]">
              Open World Map
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </motion.button>
      </section>

      {/* Discreet Louvre Telemetry Footer Bar */}
      <div className="relative z-10 border-t border-[#E5E5E5] bg-[#F6F6F6] px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 text-xs text-[#5A5A5A]">
          <div className="flex flex-wrap items-center gap-6">
            <span>
              <strong className="font-display text-lg font-medium text-black">
                {totalExhibitions}
              </strong>{" "}
              <span className="font-louvre-label text-[10px] tracking-wider uppercase">
                galeries actives
              </span>
            </span>
            <span>
              <strong className="font-display text-lg font-medium text-[#007A7C]">
                {totalArtifacts}
              </strong>{" "}
              <span className="font-louvre-label text-[10px] tracking-wider uppercase">
                artefacts indexés
              </span>
            </span>
            <span>
              <strong className="font-display text-lg font-medium text-black">
                {totalDocuments}
              </strong>{" "}
              <span className="font-louvre-label text-[10px] tracking-wider uppercase">
                archives documentaires
              </span>
            </span>
          </div>
          <span className="font-louvre-label text-[10px] tracking-[0.12em] text-[#5A5A5A] uppercase">
            Faits documentés (2006–2025) &amp; visions spéculatives (2026–2046)
          </span>
        </div>
      </div>
    </div>
  );
}
