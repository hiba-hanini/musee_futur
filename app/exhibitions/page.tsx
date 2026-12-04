import { Suspense } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { ExhibitionCard } from "@/components/museum/exhibition-card";
import { ExhibitionFilters } from "@/components/museum/exhibition-filters";
import { EphemeralExhibitionsGrid } from "@/components/mcp/ephemeral-exhibitions-grid";
import { Reveal } from "@/components/motion/reveal";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  getPublishedExhibitionCategories,
  getPublishedExhibitions,
} from "@/lib/services/exhibitions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Expositions",
  description:
    "Parcourez toutes les expositions publiées du Musée du Futur, filtrez par thématique et accédez aux œuvres et documents associés.",
};

interface ExhibitionsPageProps {
  searchParams: Promise<{ q?: string; category?: string }>;
}

export default async function ExhibitionsPage({
  searchParams,
}: ExhibitionsPageProps) {
  const params = await searchParams;
  const query = params.q ?? "";
  const category = params.category ?? "all";
  const configured = isSupabaseConfigured();

  let exhibitions: Awaited<ReturnType<typeof getPublishedExhibitions>> = [];
  let categories: string[] = [];
  let errorMsg: string | null = null;

  if (configured) {
    try {
      [exhibitions, categories] = await Promise.all([
        getPublishedExhibitions({ query, category }),
        getPublishedExhibitionCategories(),
      ]);
    } catch (err) {
      errorMsg =
        err instanceof Error
          ? err.message
          : "Erreur lors du chargement des expositions.";
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 border border-[#79380B]/20 px-3 py-2 text-[10px] font-bold tracking-[0.18em] text-[#79380B] uppercase">
            <Compass className="h-3.5 w-3.5" />
            <span>Catalogue curatorial</span>
          </div>
          <h1 className="font-display text-5xl font-medium text-[#441004] sm:text-7xl">
            Expositions du Musée
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#441004]/65 sm:text-base">
            Explorez les galeries publiées en temps réel depuis PostgreSQL.
            Utilisez la recherche par titre ou filtrez par discipline pour
            accéder aux œuvres et archives documentaires.
          </p>
        </div>

        {!configured && <SupabaseSetupBanner />}

        {errorMsg && (
          <div className="mt-6 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5 text-sm text-rose-200">
            {errorMsg}
          </div>
        )}

        <div className="mt-8">
          <Suspense fallback={<div className="glass-panel h-20 rounded-2xl" />}>
            <ExhibitionFilters
              categories={categories}
              initialQuery={query}
              initialCategory={category}
            />
          </Suspense>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-[#441004]/60">
          <span>
            {exhibitions.length} exposition{exhibitions.length > 1 ? "s" : ""}{" "}
            trouvée{exhibitions.length > 1 ? "s" : ""}
          </span>
          {(query || category !== "all") && (
            <Link
              href="/exhibitions"
              className="font-semibold text-[#79380B]"
            >
              Réinitialiser les filtres
            </Link>
          )}
        </div>

        <EphemeralExhibitionsGrid />

        {exhibitions.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {exhibitions.map((expo, index) => (
              <Reveal key={expo.id} delayMs={index * 60}>
                <ExhibitionCard exhibition={expo} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="glass-panel mt-8 p-12 text-center">
            <p className="font-display text-2xl font-medium text-[#441004]">
              Aucune exposition ne correspond à votre recherche
            </p>
            <p className="mt-2 text-sm text-[#441004]/60">
              Essayez un autre mot-clé ou réinitialisez le filtre de catégorie.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
