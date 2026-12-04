"use client";

import * as React from "react";
import type { TimelineChapter } from "@/types/museum";
import { useMcpBridge } from "@/components/mcp/mcp-bridge-provider";

function findMatchingChapter(
  chapters: TimelineChapter[],
  targetYear: number
): TimelineChapter | undefined {
  const exact = chapters.find((c) => c.milestone.year_start === targetYear);
  if (exact) return exact;

  const inRange = chapters.find(
    (c) =>
      targetYear >= c.milestone.year_start && targetYear <= c.milestone.year_end
  );
  if (inRange) return inRange;

  return chapters.reduce<TimelineChapter | undefined>((best, current) => {
    if (!best) return current;
    const bestDist = Math.abs(best.milestone.year_start - targetYear);
    const currDist = Math.abs(current.milestone.year_start - targetYear);
    return currDist < bestDist ? current : best;
  }, undefined);
}

export function TimelineList({ chapters }: { chapters: TimelineChapter[] }) {
  const { activeTravelYear } = useMcpBridge();
  const [selectedId, setSelectedId] = React.useState(
    chapters[0]?.milestone.id ?? ""
  );
  const [expandedIds, setExpandedIds] = React.useState<Set<string>>(new Set());

  const seenYears = new Set<number>();

  React.useEffect(() => {
    if (chapters.length === 0) return;

    let targetYear: number | null = activeTravelYear;
    if (targetYear === null && typeof window !== "undefined") {
      const searchYear = new URLSearchParams(window.location.search).get(
        "annee"
      );
      const hashMatch = window.location.hash.match(/^#annee-(\d{4})$/);
      const rawYear = searchYear ?? hashMatch?.[1];
      if (rawYear) {
        const parsed = Number(rawYear);
        if (Number.isFinite(parsed)) {
          targetYear = parsed;
        }
      }
    }

    if (targetYear === null) return;
    const match = findMatchingChapter(chapters, targetYear);
    if (!match) return;

    const timer = window.setTimeout(() => {
      setSelectedId(match.milestone.id);
      const el =
        document.querySelector(`#annee-${targetYear}`) ??
        document.querySelector(`#milestone-${match.milestone.id}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);

    return () => window.clearTimeout(timer);
  }, [activeTravelYear, chapters]);

  function toggleExpanded(id: string) {
    setExpandedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="relative mt-10">
      <div className="absolute top-0 bottom-0 left-5 w-px bg-[#79380B]/25 sm:left-1/2" />
      {chapters.map((chapter, index) => {
        const milestone = chapter.milestone;
        const selected = selectedId === milestone.id;
        const expanded = expandedIds.has(milestone.id);
        const isFirstForYear = !seenYears.has(milestone.year_start);
        if (isFirstForYear) {
          seenYears.add(milestone.year_start);
        }
        return (
          <article
            id={`milestone-${milestone.id}`}
            data-year-start={milestone.year_start}
            data-year-end={milestone.year_end}
            key={milestone.id}
            className={`relative mb-8 flex ${
              index % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"
            }`}
          >
            {isFirstForYear && (
              <span
                id={`annee-${milestone.year_start}`}
                className="pointer-events-none absolute -top-24 left-0 scroll-mt-28"
                aria-hidden="true"
              />
            )}
            <div
              className={`absolute left-5 z-10 h-3 w-3 -translate-x-1/2 border-2 border-[#FBF5D2] sm:left-1/2 ${
                selected ? "bg-[#79380B] ring-4 ring-[#EFBB55]/50" : "bg-[#EFBB55]"
              }`}
            />
            <div
              className={`ml-12 w-full text-left border p-6 transition-colors sm:ml-0 sm:w-[calc(50%-2.5rem)] ${
                selected
                  ? "border-[#79380B] bg-[#FEE39F]/45"
                  : "border-[#79380B]/20 bg-white/55 hover:border-[#79380B]/50"
              }`}
            >
              <span className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedId(milestone.id)}
                  aria-pressed={selected}
                  className="font-display text-4xl font-semibold text-[#79380B] focus-visible:outline-offset-4"
                >
                  {milestone.year_start}
                </button>
                <span
                  className={`border px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] uppercase ${
                    milestone.is_speculative
                      ? "border-[#AD6D15]/35 text-[#79380B]"
                      : "border-[#79380B]/25 text-[#441004]/70"
                  }`}
                >
                  {milestone.is_speculative ? "Spéculatif" : "Documenté"}
                </span>
              </span>
              <span className="mt-3 block text-[10px] font-bold tracking-[0.16em] text-[#AD6D15] uppercase">
                {milestone.period_code}
              </span>
              <span className="font-display mt-1 block text-2xl font-semibold text-[#441004]">
                {milestone.title}
              </span>
              <span
                className={`mt-3 block text-sm leading-6 text-[#441004]/65 ${
                  expanded ? "" : "line-clamp-3"
                }`}
              >
                {milestone.narrative}
              </span>
              {milestone.narrative.length > 180 && (
                <span
                  role="button"
                  tabIndex={0}
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleExpanded(milestone.id);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      event.stopPropagation();
                      toggleExpanded(milestone.id);
                    }
                  }}
                  className="mt-3 inline-block text-xs font-bold text-[#79380B]"
                >
                  {expanded ? "Réduire" : "Lire la suite"}
                </span>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
