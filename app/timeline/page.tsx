import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { AmbientField } from "@/components/game/ambient-field";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getGuidedTimelineChapters } from "@/lib/services/timeline";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Chronologie",
  description: "Chronologie interactive de 2006 à 2046.",
};

export default async function TimelinePage() {
  const configured = isSupabaseConfigured();
  let chapters: Awaited<ReturnType<typeof getGuidedTimelineChapters>> = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      chapters = await getGuidedTimelineChapters();
    } catch (error) {
      loadError =
        error instanceof Error
          ? error.message
          : "Impossible de charger la chronologie.";
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#02050f]">
      <AmbientField />
      <Navbar />
      <main id="main-content" className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {!configured && <SupabaseSetupBanner />}
        {loadError && (
          <div className="mt-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
            {loadError}
          </div>
        )}

        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-300 uppercase">
              2006 — 2046
            </p>
            <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-6xl">
              Chronologie
            </h1>
          </div>
          <Link
            href="/guided"
            className="hidden items-center gap-2 rounded-full bg-cyan-300 px-4 py-2 text-xs font-bold text-slate-950 sm:inline-flex"
          >
            Lancer le voyage
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative mt-10">
          <div className="absolute top-0 bottom-0 left-5 w-px bg-gradient-to-b from-cyan-400 via-blue-500 to-violet-500 sm:left-1/2" />
          {chapters.map((chapter, index) => (
            <article
              key={chapter.milestone.id}
              className={`relative mb-8 flex ${
                index % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"
              }`}
            >
              <div className="absolute left-5 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-slate-950 bg-cyan-300 sm:left-1/2" />
              <div className="ml-12 w-full rounded-2xl border border-white/10 bg-slate-950/75 p-5 sm:ml-0 sm:w-[calc(50%-2.5rem)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-3xl font-bold text-white">
                    {chapter.milestone.year_start}
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase ${
                    chapter.milestone.is_speculative
                      ? "border-violet-400/30 text-violet-200"
                      : "border-cyan-400/30 text-cyan-200"
                  }`}>
                    {chapter.milestone.is_speculative ? "Spéculatif" : "Documenté"}
                  </span>
                </div>
                <p className="mt-3 text-xs tracking-wider text-cyan-300 uppercase">
                  {chapter.milestone.period_code}
                </p>
                <h2 className="font-display mt-1 text-lg font-semibold text-white">
                  {chapter.milestone.title}
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-400">
                  {chapter.milestone.narrative}
                </p>
                {chapter.exhibitions[0] && (
                  <Link
                    href={`/exhibitions/${chapter.exhibitions[0].slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs text-cyan-300"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {chapter.exhibitions[0].title}
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
