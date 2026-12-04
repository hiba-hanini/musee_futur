import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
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
    <div className="flex min-h-screen flex-col bg-[#FBF5D2]">
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        {!configured && <SupabaseSetupBanner />}
        {loadError && (
          <div className="mt-5 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
            {loadError}
          </div>
        )}

        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-bold tracking-[0.22em] text-[#AD6D15] uppercase">
              2006 — 2046
            </p>
            <h1 className="font-display mt-2 text-5xl font-medium text-[#441004] sm:text-7xl">
              Chronologie
            </h1>
          </div>
          <Link
            href="/guided"
            className="hidden items-center gap-2 bg-[#79380B] px-5 py-3 text-xs font-bold text-[#FBF5D2] sm:inline-flex"
          >
            Lancer le voyage
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative mt-10">
          <div className="absolute top-0 bottom-0 left-5 w-px bg-[#79380B]/25 sm:left-1/2" />
          {chapters.map((chapter, index) => (
            <article
              key={chapter.milestone.id}
              className={`relative mb-8 flex ${
                index % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"
              }`}
            >
              <div className="absolute left-5 z-10 h-3 w-3 -translate-x-1/2 border-2 border-[#FBF5D2] bg-[#EFBB55] sm:left-1/2" />
              <div className="ml-12 w-full border border-[#79380B]/20 bg-white/55 p-6 sm:ml-0 sm:w-[calc(50%-2.5rem)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-4xl font-semibold text-[#79380B]">
                    {chapter.milestone.year_start}
                  </span>
                  <span className={`border px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] uppercase ${
                    chapter.milestone.is_speculative
                      ? "border-[#AD6D15]/35 text-[#79380B]"
                      : "border-[#79380B]/25 text-[#441004]/70"
                  }`}>
                    {chapter.milestone.is_speculative ? "Spéculatif" : "Documenté"}
                  </span>
                </div>
                <p className="mt-3 text-[10px] font-bold tracking-[0.16em] text-[#AD6D15] uppercase">
                  {chapter.milestone.period_code}
                </p>
                <h2 className="font-display mt-1 text-2xl font-semibold text-[#441004]">
                  {chapter.milestone.title}
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#441004]/65">
                  {chapter.milestone.narrative}
                </p>
                {chapter.exhibitions[0] && (
                  <Link
                    href={`/exhibitions/${chapter.exhibitions[0].slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#79380B]"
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
      <Footer />
    </div>
  );
}
