import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getGuidedTimelineChapters } from "@/lib/services/timeline";
import { TimelineList } from "@/components/museum/timeline-list";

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

        {chapters.length > 0 ? (
          <TimelineList chapters={chapters} />
        ) : (
          <div className="mt-10 border border-dashed border-[#79380B]/25 p-10 text-center">
            <p className="font-display text-2xl text-[#441004]">
              Chronologie en préparation
            </p>
            <p className="mt-2 text-sm text-[#441004]/60">
              Aucun jalon n&apos;est actuellement publié.
            </p>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
