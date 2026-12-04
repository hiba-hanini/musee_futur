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
      <div className="mx-auto max-w-3xl rounded-3xl border border-dashed border-white/15 bg-slate-950/70 p-10 text-center">
        <p className="font-display text-xl text-white">Aucun jalon disponible</p>
        <p className="mt-2 text-sm text-slate-400">
          Chargez les migrations et les données 2006–2046 dans Supabase pour
          démarrer le voyage guidé.
        </p>
      </div>
    );
  }

  const chapter = chapters[activeIndex];
  const milestone = chapter.milestone;
  const atEnd = activeIndex === chapters.length - 1;
  const isPlaying = !paused && !atEnd;
  const progress =
    ((milestone.year_start - 2006) / (2046 - 2006)) * 100;

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Entrée principale
        </Link>
        <span className="font-mono text-[11px] tracking-[0.18em] text-cyan-300 uppercase">
          Visite chronologique • 8 ères
        </span>
      </div>

      <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#050a18]/80">
        <div className="absolute top-0 left-0 h-1 w-full bg-white/5">
          <motion.div
            className={milestone.is_speculative ? "h-full bg-violet-400" : "h-full bg-cyan-400"}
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
              {milestone.visual_url && failedVisualUrl !== milestone.visual_url ? (
                <motion.img
                  key={milestone.visual_url}
                  initial={{ opacity: 0, scale: 1.08 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.8 }}
                  src={milestone.visual_url}
                  alt={`Illustration de l'ère « ${milestone.title} »`}
                  onError={() => setFailedVisualUrl(milestone.visual_url)}
                  className="absolute inset-0 h-full w-full object-cover"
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
              <div className="absolute inset-0 bg-gradient-to-t from-[#050a18] via-[#050a18]/15 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#050a18]" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                <span className="rounded-full border border-white/15 bg-slate-950/70 px-3 py-1 font-mono text-xs text-white backdrop-blur">
                  {milestone.period_code}
                </span>
                <span className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase ${
                  milestone.is_speculative
                    ? "border-violet-400/40 bg-violet-500/20 text-violet-200"
                    : "border-cyan-400/40 bg-cyan-400/20 text-cyan-100"
                }`}>
                  {milestone.is_speculative ? "Vision spéculative" : "Fait documenté"}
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
                    className="font-display text-7xl font-bold tracking-tight text-white sm:text-8xl"
                  >
                    {milestone.year_start}
                  </motion.span>
                  <span className="font-mono text-sm text-slate-500">
                    / {milestone.year_end}
                  </span>
                </div>

                <p className="mt-3 text-xs font-semibold tracking-[0.22em] text-cyan-300 uppercase">
                  {milestone.subtitle}
                </p>
                <h1 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                  {milestone.title}
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                  {milestone.narrative}
                </p>

                {chapter.innovationsList.length > 0 && (
                  <div className="mt-6">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-violet-300 uppercase">
                      Innovations et ruptures
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {chapter.innovationsList.map((innovation) => (
                        <span
                          key={innovation}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-200"
                        >
                          {innovation}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {chapter.exhibitions.length > 0 && (
                  <div className="mt-6 border-t border-white/8 pt-5">
                    <p className="font-mono text-[10px] tracking-[0.18em] text-slate-500 uppercase">
                      Galerie associée
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {chapter.exhibitions.map((exhibition) => (
                        <Link
                          key={exhibition.id}
                          href={`/exhibitions/${exhibition.slug}`}
                          className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-100 hover:border-cyan-300/60"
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

              <div className="mt-8 flex items-center justify-between border-t border-white/8 pt-5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => move(-1)}
                    disabled={activeIndex === 0}
                    aria-label="Période précédente"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-300 disabled:opacity-30"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (atEnd) {
                        setActiveIndex(0);
                        setPaused(false);
                      } else {
                        setPaused((value) => !value);
                      }
                    }}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-cyan-300 text-slate-950"
                    aria-label={
                      atEnd
                        ? "Recommencer la lecture automatique"
                        : paused
                          ? "Reprendre la lecture"
                          : "Mettre en pause"
                    }
                    aria-pressed={paused}
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => move(1)}
                    disabled={activeIndex === chapters.length - 1}
                    aria-label="Période suivante"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-300 disabled:opacity-30"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>
                <span className="font-mono text-xs text-slate-500">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(chapters.length).padStart(2, "0")}
                </span>
              </div>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  );
}
