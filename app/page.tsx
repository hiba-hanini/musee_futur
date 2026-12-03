import { Navbar } from "@/components/layout/navbar";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { AmbientField } from "@/components/game/ambient-field";
import { EntranceHub } from "@/components/game/entrance-hub";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getGuidedTimelineChapters } from "@/lib/services/timeline";
import { getMuseumStats } from "@/lib/services/documents";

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
  let loadError: string | null = null;

  if (configured) {
    try {
      const [chapters, museumStats] = await Promise.all([
        getGuidedTimelineChapters(),
        getMuseumStats(),
      ]);
      milestones = chapters.map((c) => c.milestone);
      stats = museumStats;
    } catch (err) {
      loadError =
        err instanceof Error
          ? err.message
          : "Impossible de charger le portail depuis Supabase.";
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#02050f]">
      <AmbientField />
      <Navbar />

      <main className="relative z-10 flex-1">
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
          totalExhibitions={stats.publishedExhibitions}
          totalArtifacts={stats.totalArtifacts}
          totalDocuments={stats.totalDocuments}
        />
      </main>
    </div>
  );
}
