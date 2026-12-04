import { Suspense } from "react";
import Link from "next/link";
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

async function GuidedJourneyContent({
  configured,
}: {
  configured: boolean;
}) {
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
    <>
      {loadError && (
        <div className="mx-auto mt-5 max-w-7xl rounded-2xl border border-rose-700/30 bg-rose-100 px-5 py-4 text-sm text-rose-950 sm:px-6">
          {loadError}
        </div>
      )}
      <GuidedJourney chapters={chapters} />
    </>
  );
}

function GuidedJourneyLoading() {
  return (
    <section
      aria-busy="true"
      aria-label="Chargement du voyage guidé"
      className="mx-auto max-w-7xl px-4 py-8 text-[#441004] sm:px-6 lg:px-8"
    >
      <div className="rounded-[2rem] border border-[#79380B]/20 bg-[#FBF5D2]/95 p-6 shadow-[0_18px_60px_-36px_rgba(68,16,4,0.4)] sm:p-10">
        <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#AD6D15] uppercase">
          Voyage guidé
        </p>
        <h1 className="font-display mt-3 text-3xl font-semibold sm:text-4xl">
          Préparation du parcours
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#441004]/70">
          Le contenu de la visite se charge. Vous pouvez déjà parcourir les
          expositions du musée.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-[1fr_auto]">
          <div className="h-28 animate-pulse rounded-2xl bg-[#FEE39F]" />
          <Link
            href="/exhibitions"
            className="inline-flex items-center justify-center rounded-full border border-[#79380B]/25 px-5 py-3 text-sm font-semibold text-[#79380B] transition hover:border-[#AD6D15] hover:bg-[#EFBB55]/15"
          >
            Voir les expositions
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function GuidedPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FBF5D2]">
      <AmbientField />
      <Navbar />
      <main id="main-content" className="relative z-10">
        {!configured && (
          <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
            <SupabaseSetupBanner />
          </div>
        )}
        <Suspense fallback={<GuidedJourneyLoading />}>
          <GuidedJourneyContent configured={configured} />
        </Suspense>
      </main>
    </div>
  );
}
