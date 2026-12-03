import { Navbar } from "@/components/layout/navbar";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { AmbientField } from "@/components/game/ambient-field";
import { EntranceHub } from "@/components/game/entrance-hub";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getGuidedTimelineChapters } from "@/lib/services/timeline";
import { getMuseumStats } from "@/lib/services/documents";
import { getMuseumHomeGalleries } from "@/lib/services/museum-catalog";
import type { MuseumHomeGallery } from "@/lib/services/museum-catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const configured = isSupabaseConfigured();

  let milestones: Awaited<ReturnType<typeof getGuidedTimelineChapters>>[number]["milestone"][] =
    [];
  let stats = {
    publishedExhibitions: 0,
    totalExhibitions: 0,
    totalArtifacts: 0,
    totalDocuments: 0,
  };
  let galleries: MuseumHomeGallery[] = [];
  let loadError: string | null = null;

  if (configured) {
    const [chaptersResult, statsResult, galleriesResult] = await Promise.allSettled([
      getGuidedTimelineChapters(),
      getMuseumStats(),
      getMuseumHomeGalleries(),
    ]);

    if (chaptersResult.status === "fulfilled") {
      milestones = chaptersResult.value.map((chapter) => chapter.milestone);
    } else {
      loadError =
        chaptersResult.reason instanceof Error
          ? chaptersResult.reason.message
          : "Impossible de charger la chronologie depuis Supabase.";
    }

    if (statsResult.status === "fulfilled") {
      stats = statsResult.value;
    } else {
      loadError ??=
        statsResult.reason instanceof Error
          ? statsResult.reason.message
          : "Impossible de charger les chiffres du musée.";
    }

    if (galleriesResult.status === "fulfilled") {
      galleries = galleriesResult.value;
    } else {
      loadError ??=
        galleriesResult.reason instanceof Error
          ? galleriesResult.reason.message
          : "Impossible de charger les galeries du musée.";
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#02050f]">
      <AmbientField />
      <Navbar />

      <main id="main-content" className="relative z-10 flex-1">
        {!configured && (
          <div className="px-4 pt-4 sm:px-6 lg:px-8">
            <SupabaseSetupBanner />
          </div>
        )}

        {loadError && (
          <div className="mx-auto mt-6 max-w-4xl rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-xs text-rose-200">
            {loadError}
          </div>
        )}

        <EntranceHub
          milestones={milestones}
          publishedExhibitions={stats.publishedExhibitions}
          totalArtifacts={stats.totalArtifacts}
          totalDocuments={stats.totalDocuments}
          galleries={galleries}
        />
      </main>
    </div>
  );
}
