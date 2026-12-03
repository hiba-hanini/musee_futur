import { Navbar } from "@/components/layout/navbar";
import { AmbientField } from "@/components/game/ambient-field";
import { ExploreWorld } from "@/components/game/explore-world";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getExplorationWorldNodes } from "@/lib/services/timeline";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Exploration libre",
  description:
    "Explorez les zones interactives du Musée du Futur à votre rythme.",
};

export default async function ExplorePage() {
  const configured = isSupabaseConfigured();
  let nodes: Awaited<ReturnType<typeof getExplorationWorldNodes>> = [];
  let loadError: string | null = null;

  if (configured) {
    try {
      nodes = await getExplorationWorldNodes();
    } catch (error) {
      loadError =
        error instanceof Error
          ? error.message
          : "Impossible de charger la carte du musée.";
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
        <ExploreWorld nodes={nodes} />
      </main>
    </div>
  );
}
