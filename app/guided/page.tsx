import { Navbar } from "@/components/layout/navbar";
import { AmbientField } from "@/components/game/ambient-field";
import { GuidedJourney } from "@/components/game/guided-journey";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getGuidedTimelineChapters } from "@/lib/services/timeline";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Voyage guidé",
  description:
    "Traversez la chronologie immersive du Musée du Futur de 2006 à 2046.",
};

export default async function GuidedPage() {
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
          : "Impossible de charger le voyage guidé.";
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#02050f]">
      <AmbientField />
      <Navbar />
      <main id="main-content" className="relative z-10">
        {!configured && (
          <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
            <SupabaseSetupBanner />
          </div>
        )}
        {loadError && (
          <div className="mx-auto mt-5 max-w-7xl rounded-2xl border border-rose-500/40 bg-rose-500/10 px-5 py-4 text-sm text-rose-200 sm:px-6">
            {loadError}
          </div>
        )}
        <GuidedJourney chapters={chapters} />
      </main>
    </div>
  );
}
