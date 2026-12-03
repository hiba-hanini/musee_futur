import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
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
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white">
      <AmbientField />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        {!configured && <SupabaseSetupBanner />}
        {loadError && (
          <div className="mt-5 border border-[#9B2226]/35 bg-[#FBEAEA] p-5 text-sm text-[#9B2226]">
            {loadError}
          </div>
        )}

        <div className="flex items-end justify-between gap-5 border-b border-[#E5E5E5] pb-8">
          <div>
            <p className="font-louvre-label text-[11px] font-semibold tracking-[0.22em] text-[#007A7C] uppercase">
              2006 — 2046
            </p>
            <h1 className="font-display mt-2 text-4xl font-normal text-black sm:text-6xl">
              Chronologie
            </h1>
          </div>
          <Link
            href="/guided"
            className="font-louvre-label hidden items-center gap-2 rounded-full bg-black px-5 py-2.5 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#007A7C] sm:inline-flex"
          >
            Lancer le voyage
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="relative mt-12">
          <div className="absolute top-0 bottom-0 left-5 w-px bg-[#E5E5E5] sm:left-1/2" />
          {chapters.map((chapter, index) => (
            <article
              key={chapter.milestone.id}
              className={`relative mb-8 flex ${
                index % 2 === 0 ? "sm:flex-row" : "sm:flex-row-reverse"
              }`}
            >
              <div
                className={`absolute top-6 left-5 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white sm:left-1/2 ${
                  chapter.milestone.is_speculative
                    ? "bg-[#C5A059]"
                    : "bg-[#007A7C]"
                }`}
              />
              <div className="ml-12 w-full border border-[#E5E5E5] bg-white p-6 transition-colors hover:border-black sm:ml-0 sm:w-[calc(50%-2.5rem)]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-4xl font-normal text-black">
                    {chapter.milestone.year_start}
                  </span>
                  <span
                    className={`font-louvre-label rounded-full border px-3 py-1 text-[10px] font-semibold tracking-wider uppercase ${
                      chapter.milestone.is_speculative
                        ? "border-[#C5A059]/60 bg-[#FAF4E6] text-[#7A5610]"
                        : "border-[#007A7C]/35 bg-[#EEF7F7] text-[#005F61]"
                    }`}
                  >
                    {chapter.milestone.is_speculative ? "Spéculatif" : "Documenté"}
                  </span>
                </div>
                <p className="font-louvre-label mt-3 text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
                  {chapter.milestone.period_code}
                </p>
                <h2 className="font-display mt-1 text-xl font-medium text-black">
                  {chapter.milestone.title}
                </h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#5A5A5A]">
                  {chapter.milestone.narrative}
                </p>
                {chapter.exhibitions[0] && (
                  <Link
                    href={`/exhibitions/${chapter.exhibitions[0].slug}`}
                    className="font-louvre-label mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#007A7C] uppercase hover:text-black"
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
