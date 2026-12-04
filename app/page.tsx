import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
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
    const [chaptersResult, statsResult, galleriesResult] =
      await Promise.allSettled([
        getGuidedTimelineChapters(),
        getMuseumStats(),
        getMuseumHomeGalleries(),
      ]);

    if (chaptersResult.status === "fulfilled") {
      milestones = chaptersResult.value.map((chapter) => chapter.milestone);
    } else {
      console.error(
        "Impossible de charger la chronologie de l’accueil.",
        chaptersResult.reason
      );
      loadError = "Une partie de la visite ne peut pas être chargée pour le moment.";
    }

    if (statsResult.status === "fulfilled") {
      stats = statsResult.value;
    } else {
      console.error(
        "Impossible de charger les chiffres de l’accueil.",
        statsResult.reason
      );
      loadError ??= "Certaines collections ne peuvent pas être chargées pour le moment.";
    }

    if (galleriesResult.status === "fulfilled") {
      galleries = galleriesResult.value;
    } else {
      console.error(
        "Impossible de charger les galeries de l’accueil.",
        galleriesResult.reason
      );
      loadError ??= "Certaines collections ne peuvent pas être chargées pour le moment.";
    }
  }

  return (
    <div className="flex min-h-screen flex-col overflow-x-hidden">
      <Navbar />

      <div className="relative z-10 flex-1">
        {!configured && (
          <div className="px-4 pt-4 sm:px-6 lg:px-8">
            <SupabaseSetupBanner />
          </div>
        )}

        {loadError && (
          <div
            role="status"
            className="mx-auto mt-6 max-w-4xl border border-[#79380B]/30 bg-[#FEE39F] p-4 text-xs text-[#441004]"
          >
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
      </div>
      <Footer />
    </div>
  );
}
