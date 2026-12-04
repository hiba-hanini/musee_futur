"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
} from "lucide-react";
import type { TimelineChapter } from "@/types/museum";
import { useDiscoveryJournal } from "@/lib/game/use-journal";

interface GuidedJourneyProps {
  chapters: TimelineChapter[];
}

const periodVisuals: Record<string, { src: string; alt: string }> = {
  "2006-2010": {
    src: "/images/salle5/OBJ59_wii-remote.jpg",
    alt: "Télécommande Wii, innovation interactive de 2006",
  },
  "2011-2015": {
    src: "/images/salle1/OBJ01_alexnet.png",
    alt: "Schéma d'AlexNet, réseau neuronal de 2012",
  },
  "2016-2020": {
    src: "/images/salle1/OBJ02_alphago-bat-lee-sedol.jpg",
    alt: "AlphaGo face à Lee Sedol en 2016",
  },
  "2021-2025": {
    src: "/images/salle1/OBJ05_chatgpt-ouvre-l-ia-au-grand-pu.jpg",
    alt: "L'arrivée de ChatGPT auprès du grand public en 2022",
  },
  "2026-2030": {
    src: "/images/salle1/OBJ75_babysense.jpg",
    alt: "BabySense, décodeur de pleurs de nourrissons imaginé pour 2028",
  },
  "2031-2035": {
    src: "/images/salle1/OBJ77_zoovox.jpg",
    alt: "ZooVox, traducteur entre humains et mammifères imaginé pour 2035",
  },
  "2036-2040": {
    src: "/images/salle8/OBJ117_atmo-carbone.jpg",
    alt: "Atmo-Carbone, technologie de capture du CO₂ imaginée pour 2036",
  },
  "2041-2046": {
    src: "/images/salle_curiosites/OBJ42_inauguration-du-musee-des-reus.jpg",
    alt: "Inauguration du Musée des réussites de l'Humanité en 2046",
  },
};

export function GuidedJourney({ chapters }: GuidedJourneyProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [failedVisualUrl, setFailedVisualUrl] = React.useState<string | null>(null);
  const { recordDiscovery } = useDiscoveryJournal();

  const move = React.useCallback(
    (direction: -1 | 1) => {
      setActiveIndex((current) =>
        Math.max(0, Math.min(chapters.length - 1, current + direction))
      );
    },
    [chapters.length]
  );

  React.useEffect(() => {
    if (paused || chapters.length < 2 || activeIndex >= chapters.length - 1) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((current) => Math.min(current + 1, chapters.length - 1));
    }, 9000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, chapters.length, paused]);

  React.useEffect(() => {
    const chapter = chapters[activeIndex];
    if (!chapter) return;
    recordDiscovery({
      id: chapter.milestone.id,
      type: "era",
      title: `${chapter.milestone.year_start}–${chapter.milestone.year_end}`,
      subtitle: chapter.milestone.title,
    });
  }, [activeIndex, chapters, recordDiscovery]);

  if (chapters.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-dashed border-[#79380B]/25 bg-white/80 p-10 text-center shadow-sm">
        <p className="font-display text-xl text-[#441004]">Aucun jalon disponible</p>
        <p className="mt-2 text-sm text-[#79380B]">
          Chargez les migrations et les données 2006–2046 dans Supabase pour
          démarrer le voyage guidé.
        </p>
      </div>
    );
  }

  const chapter = chapters[activeIndex];
  const milestone = chapter.milestone;
  const visual = periodVisuals[milestone.period_code];
  const atEnd = activeIndex === chapters.length - 1;
  const isPlaying = !paused && !atEnd;
  const progress =
    ((milestone.year_start - 2006) / (2046 - 2006)) * 100;

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 text-[#441004] sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[#79380B]/25 bg-white/70 px-3 py-1.5 text-xs font-semibold text-[#79380B] transition hover:border-[#AD6D15] hover:text-[#441004]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Entrée principale
        </Link>
        <span className="font-mono text-[11px] font-semibold tracking-[0.18em] text-[#79380B] uppercase">
          Visite chronologique • 8 ères
        </span>
      </div>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#79380B]/20 bg-white/80 px-4 py-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => move(-1)}
            disabled={activeIndex === 0}
            aria-label="Période précédente"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#79380B]/25 text-[#79380B] transition hover:border-[#AD6D15] hover:bg-[#EFBB55]/15 disabled:opacity-30"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          {atEnd ? (
            <Link
              href="/exhibitions"
              className="inline-flex items-center gap-2 rounded-full bg-[#79380B] px-4 py-2.5 text-xs font-semibold text-[#FBF5D2] transition hover:bg-[#441004]"
            >
              Retour aux expositions
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setPaused((value) => !value)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#79380B] text-[#FBF5D2] transition hover:bg-[#441004]"
              aria-label={paused ? "Reprendre la lecture" : "Mettre en pause"}
              aria-pressed={paused}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => move(1)}
            disabled={atEnd}
            aria-label="Période suivante"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#79380B]/25 text-[#79380B] transition hover:border-[#AD6D15] hover:bg-[#EFBB55]/15 disabled:opacity-30"
          >
            <SkipForward className="h-4 w-4" />
          </button>
        </div>
        <span className="font-mono text-xs font-semibold text-[#79380B]">
          {String(activeIndex + 1).padStart(2, "0")} /{" "}
          {String(chapters.length).padStart(2, "0")}
        </span>
      </div>

      <div className="relative overflow-hidden rounded-[2rem] border border-[#79380B]/20 bg-[#FBF5D2]/95 shadow-[0_18px_60px_-36px_rgba(68,16,4,0.4)]">
        <div className="absolute top-0 left-0 h-1 w-full bg-[#79380B]/10">
          <motion.div
            className={milestone.is_speculative ? "h-full bg-violet-700" : "h-full bg-[#AD6D15]"}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={milestone.id}
            initial={{ opacity: 0, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.985 }}
            transition={{ duration: 0.55 }}
            className="grid min-h-[560px] lg:grid-cols-[1.05fr_0.95fr]"
          >
            <div className="relative min-h-[280px] overflow-hidden lg:min-h-[560px]">
              {visual && failedVisualUrl !== visual.src ? (
                <motion.img
                  key={visual.src}
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                  src={visual.src}
                  alt={visual.alt}
                  onError={() => setFailedVisualUrl(visual.src)}
                  className="absolute inset-0 h-full w-full object-cover brightness-[.92] contrast-[1.05] saturate-[.78] sepia-[.1]"
                />
              ) : (
                <div className="absolute inset-0 grid place-items-center bg-[#FEE39F] text-center">
                  <div className="max-w-xs px-6">
                    <Sparkles className="mx-auto h-10 w-10 text-[#79380B]" />
                    <p className="font-display mt-4 text-2xl text-[#441004]">
                      Illustration à venir
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[#441004]/65">
                      {milestone.period_code}
                    </p>
                  </div>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#441004]/60 via-[#441004]/5 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#FBF5D2]/10 lg:to-[#FBF5D2]" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <span className="rounded-full border border-[#FEE39F]/70 bg-[#441004]/85 px-3 py-1 font-mono text-xs font-semibold text-[#FBF5D2] backdrop-blur">
                  {milestone.period_code}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-9 lg:p-10">
              <div>
                <div className="flex items-baseline gap-3">
                  <motion.span
                    key={milestone.year_start}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="font-display text-7xl font-bold tracking-tight text-[#441004] sm:text-8xl"
                  >
                    {milestone.year_start}
                  </motion.span>
                  <span className="font-mono text-sm font-medium text-[#79380B]/75">
                    / {milestone.year_end}
                  </span>
                </div>

                <p className="mt-3 text-xs font-bold tracking-[0.22em] text-[#AD6D15] uppercase">
                  {milestone.subtitle}
                </p>
                <h1 className="font-display mt-2 text-2xl font-bold text-[#441004] sm:text-3xl">
                  {milestone.title}
                </h1>
                {atEnd && (
                  <div className="mt-4 rounded-2xl border border-[#AD6D15]/35 bg-[#EFBB55]/15 p-4">
                    <span className="inline-flex rounded-full bg-[#79380B] px-3 py-1 text-[11px] font-bold text-[#FBF5D2]">
                      Parcours terminé
                    </span>
                    <p className="mt-3 text-sm leading-6 text-[#441004]">
                      Vous avez parcouru {chapters.length} ères, de{" "}
                      {chapters[0].milestone.year_start} à {milestone.year_end}.
                    </p>
                  </div>
                )}
                <p className="mt-5 max-w-xl text-sm leading-7 text-[#441004]/80 sm:text-base">
                  {milestone.narrative}
                </p>

                {chapter.innovationsList.length > 0 && (
                  <div className="mt-6">
                    <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#79380B] uppercase">
                      Innovations et ruptures
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {chapter.innovationsList.map((innovation) => (
                        <span
                          key={innovation}
                          className="rounded-full border border-[#79380B]/20 bg-white/65 px-3 py-1.5 text-xs font-medium text-[#441004]"
                        >
                          {innovation}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {chapter.exhibitions.length > 0 && (
                  <div className="mt-6 border-t border-[#79380B]/15 pt-5">
                    <p className="mb-3 text-xs leading-5 text-[#441004]/80">
                      Ces salles sont associées à cette période dans le parcours du musée.
                    </p>
                    <p className="font-mono text-[10px] font-bold tracking-[0.18em] text-[#79380B] uppercase">
                      Galerie associée
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {chapter.exhibitions.map((exhibition) => (
                        <Link
                          key={exhibition.id}
                          href={`/exhibitions/${exhibition.slug}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-[#AD6D15]/30 bg-[#EFBB55]/15 px-3 py-2 text-xs font-semibold text-[#441004] transition hover:border-[#AD6D15]/70 hover:bg-[#EFBB55]/25"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          {exhibition.title}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

            </div>
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  );
}
