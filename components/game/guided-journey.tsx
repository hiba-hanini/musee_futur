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
    if (paused || chapters.length < 2) return;
    const timer = window.setInterval(() => {
      setActiveIndex((current) =>
        current >= chapters.length - 1 ? 0 : current + 1
      );
    }, 9000);
    return () => window.clearInterval(timer);
  }, [chapters.length, paused]);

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
      <div className="mx-auto my-10 max-w-3xl border border-dashed border-[#C6C6C6] bg-[#F6F6F6] p-10 text-center text-[#1A1A1A]">
        <p className="font-display text-2xl font-normal text-black">
          Aucun jalon disponible
        </p>
        <p className="mt-2 text-sm text-[#5A5A5A]">
          Chargez les migrations et les données 2006–2046 dans Supabase pour
          démarrer le voyage guidé.
        </p>
      </div>
    );
  }

  const chapter = chapters[activeIndex];
  const milestone = chapter.milestone;
  const progress =
    ((milestone.year_start - 2006) / (2046 - 2006)) * 100;

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 text-[#1A1A1A] sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/"
          className="font-louvre-label inline-flex items-center gap-2 rounded-full border border-[#C6C6C6] bg-white px-4 py-2 text-[11px] font-medium tracking-[0.12em] text-[#333333] uppercase transition-colors hover:border-black hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Entrée principale
        </Link>
        <span className="font-louvre-label text-[11px] font-semibold tracking-[0.2em] text-[#007A7C] uppercase">
          Chronologie guidée / 08 ères
        </span>
      </div>

      <div className="relative overflow-hidden border border-[#E5E5E5] bg-white">
        <div className="h-1 w-full bg-[#E5E5E5]">
          <motion.div
            className={
              milestone.is_speculative
                ? "h-full bg-[#C5A059]"
                : "h-full bg-[#007A7C]"
            }
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>

        <AnimatePresence mode="wait">
          <motion.section
            key={milestone.id}
            initial={{ opacity: 0, scale: 1.01 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.99 }}
            transition={{ duration: 0.5 }}
            className="grid min-h-[560px] lg:grid-cols-[1.05fr_0.95fr]"
          >
            <div className="relative min-h-[280px] overflow-hidden border-b border-[#E5E5E5] bg-[#F6F6F6] lg:min-h-[560px] lg:border-r lg:border-b-0">
              <motion.img
                key={milestone.visual_url}
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
                src={milestone.visual_url}
                alt={milestone.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between">
                <span className="font-louvre-label border border-white/25 bg-black/85 px-3 py-1 text-[11px] font-medium tracking-wider text-white">
                  {milestone.period_code}
                </span>
                <span
                  className={`font-louvre-label rounded-full border px-3.5 py-1 text-[10px] font-semibold tracking-[0.14em] uppercase ${
                    milestone.is_speculative
                      ? "border-[#C5A059] bg-black/85 text-[#FFDB7D]"
                      : "border-[#007A7C] bg-black/85 text-[#1BA39C]"
                  }`}
                >
                  {milestone.is_speculative
                    ? "Vision spéculative"
                    : "Fait documenté"}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between bg-white p-6 sm:p-9 lg:p-10">
              <div>
                <div className="flex items-baseline gap-3">
                  <motion.span
                    key={milestone.year_start}
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="font-display text-7xl font-normal tracking-tight text-black sm:text-8xl"
                  >
                    {milestone.year_start}
                  </motion.span>
                  <span className="font-louvre-label text-sm font-medium text-[#5A5A5A]">
                    / {milestone.year_end}
                  </span>
                </div>

                <p className="font-louvre-label mt-3 text-[11px] font-semibold tracking-[0.22em] text-[#007A7C] uppercase">
                  {milestone.subtitle}
                </p>
                <h1 className="font-display mt-2 text-3xl font-normal text-black sm:text-4xl">
                  {milestone.title}
                </h1>
                <p className="mt-5 max-w-xl text-sm leading-7 text-[#333333] sm:text-base">
                  {milestone.narrative}
                </p>

                {chapter.innovationsList.length > 0 && (
                  <div className="mt-6">
                    <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#7A5610] uppercase">
                      Innovations &amp; ruptures
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {chapter.innovationsList.map((innovation) => (
                        <span
                          key={innovation}
                          className="rounded-full border border-[#E5E5E5] bg-[#F6F6F6] px-3.5 py-1.5 text-xs text-[#1A1A1A]"
                        >
                          {innovation}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {chapter.exhibitions.length > 0 && (
                  <div className="mt-6 border-t border-[#E5E5E5] pt-5">
                    <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#5A5A5A] uppercase">
                      Galerie associée
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {chapter.exhibitions.map((exhibition) => (
                        <Link
                          key={exhibition.id}
                          href={`/exhibitions/${exhibition.slug}`}
                          className="inline-flex items-center gap-2 border border-[#E5E5E5] bg-[#F6F6F6] px-3.5 py-2 text-xs text-black transition-colors hover:border-black hover:bg-white hover:text-[#007A7C]"
                        >
                          <Sparkles className="h-3.5 w-3.5 text-[#007A7C]" />
                          {exhibition.title}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[#E5E5E5] pt-5">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => move(-1)}
                    disabled={activeIndex === 0}
                    aria-label="Période précédente"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C6C6C6] bg-white text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <SkipBack className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaused((value) => !value)}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#007A7C] text-white transition-colors hover:bg-[#005F61]"
                    aria-label={paused ? "Reprendre la lecture" : "Mettre en pause"}
                  >
                    {paused ? (
                      <Play className="h-4 w-4" />
                    ) : (
                      <Pause className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => move(1)}
                    disabled={activeIndex === chapters.length - 1}
                    aria-label="Période suivante"
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C6C6C6] bg-white text-black transition-colors hover:border-black disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>
                </div>
                <span className="font-louvre-label text-xs font-medium tracking-wider text-[#5A5A5A]">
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
