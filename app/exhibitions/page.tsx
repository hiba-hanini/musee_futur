import { Suspense } from "react";
import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { ExhibitionCard } from "@/components/museum/exhibition-card";
import { ExhibitionFilters } from "@/components/museum/exhibition-filters";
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
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <div className="font-louvre-label inline-flex items-center gap-2 rounded-full border border-[#007A7C]/35 bg-[#EEF7F7] px-3.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-[#005F61] uppercase">
            <Compass className="h-3.5 w-3.5" />
            <span>Catalogue curatorial</span>
          </div>
          <h1 className="font-display text-4xl font-normal text-black sm:text-5xl">
            Expositions du Musée
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#5A5A5A] sm:text-base">
            Explorez les galeries publiées en temps réel depuis PostgreSQL.
            Utilisez la recherche par titre ou filtrez par discipline pour
            accéder aux œuvres et archives documentaires.
          </p>
        </div>

        {!configured && <SupabaseSetupBanner />}

        {errorMsg && (
          <div className="mt-6 border border-[#9B2226]/35 bg-[#FBEAEA] p-5 text-sm text-[#9B2226]">
            {errorMsg}
          </div>
        )}

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="h-20 border border-[#E5E5E5] bg-[#F6F6F6]" />
            }
          >
            <ExhibitionFilters
              categories={categories}
              initialQuery={query}
              initialCategory={category}
            />
          </Suspense>
        </div>

        <div className="mt-6 flex items-center justify-between text-xs text-[#5A5A5A]">
          <span>
            {exhibitions.length} exposition{exhibitions.length > 1 ? "s" : ""}{" "}
            trouvée{exhibitions.length > 1 ? "s" : ""}
          </span>
          {(query || category !== "all") && (
            <Link
              href="/exhibitions"
              className="font-louvre-label text-[11px] font-semibold tracking-wider text-[#007A7C] uppercase hover:text-black"
            >
              Réinitialiser les filtres
            </Link>
          )}
        </div>

        {exhibitions.length > 0 ? (
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {exhibitions.map((expo, index) => (
              <Reveal key={expo.id} delayMs={index * 60}>
                <ExhibitionCard exhibition={expo} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-8 border border-[#E5E5E5] bg-[#F6F6F6] p-12 text-center">
            <p className="font-display text-2xl font-normal text-black">
              Aucune exposition ne correspond à votre recherche
            </p>
            <p className="mt-2 text-sm text-[#5A5A5A]">
              Essayez un autre mot-clé ou réinitialisez le filtre de catégorie.
            </p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
