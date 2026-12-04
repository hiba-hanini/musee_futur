"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Clock3, Layers3 } from "lucide-react";
import {
  AnomalieCarte,
  AnomalieOmbre,
  AnomalieSablier,
  CARTE_NORMALE,
} from "@/components/enquete/Anomalies";
import type { TimelineMilestone } from "@/types/museum";
import type { MuseumHomeGallery } from "@/lib/services/museum-catalog";
import { getFirstSentence } from "@/lib/utils";

interface EntranceHubProps {
  milestones: TimelineMilestone[];
  publishedExhibitions: number;
  totalArtifacts: number;
  totalDocuments: number;
  galleries: MuseumHomeGallery[];
}

export function EntranceHub({
  milestones,
  publishedExhibitions,
  totalArtifacts,
  totalDocuments,
  galleries,
}: EntranceHubProps) {
  const publishedGalleries = galleries.filter(
    (gallery) => gallery.status === "published"
  );
  const cabinetGallery = publishedGalleries.find((gallery) =>
    gallery.title.toLocaleLowerCase().includes("cabinet des curiosités")
  );
  const featuredGalleries = [
    ...(cabinetGallery ? [cabinetGallery] : []),
    ...publishedGalleries.filter((gallery) => gallery.id !== cabinetGallery?.id),
  ].slice(0, 3);
  const isSalle2Gallery = (gallery: MuseumHomeGallery) =>
    gallery.slug === "salle-2-cap-sur-les-etoiles" ||
    gallery.title.toLocaleLowerCase().includes("salle 2");
  const carteAnomalyIndex = (() => {
    const idx = featuredGalleries.findIndex((g) => !isSalle2Gallery(g));
    return idx >= 0 ? idx : 0;
  })();

  return (
    <main id="main-content">
      <section className="relative isolate min-h-[620px] overflow-hidden bg-[#441004] text-[#FBF5D2]">
        <Image
          src="/images/hero-museum.svg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(68,16,4,.92)_0%,rgba(68,16,4,.68)_46%,rgba(68,16,4,.12)_100%)]" />
        <div className="relative mx-auto flex min-h-[620px] max-w-[1440px] items-end px-5 py-16 sm:px-8 lg:px-12 lg:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="w-full max-w-5xl"
          >
            <p className="mb-5 text-[11px] font-semibold tracking-[0.28em] text-[#FEE39F] uppercase">
              Un voyageur revenu de 2046
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <h1 className="font-display max-w-4xl text-5xl leading-[0.92] font-medium sm:text-7xl lg:text-[86px]">
                Je reviens de 2046.
                <span className="block italic text-[#EFBB55]">
                  Voici ce que l’humanité a réussi.
                  <span className="ml-3 inline-block translate-y-2 align-middle not-italic">
                    <AnomalieSablier size={84} />
                  </span>
                </span>
              </h1>
            </div>
            <p className="mt-7 max-w-xl text-base leading-7 text-[#FBF5D2]/90 sm:text-lg">
              Des inventions, des découvertes et des histoires humaines qui ont
              changé le monde — racontées depuis demain.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/guided"
                className="inline-flex items-center justify-center gap-3 bg-[#EFBB55] px-6 py-4 text-xs font-bold tracking-[0.12em] text-[#441004] uppercase transition-colors hover:bg-[#FEE39F]"
              >
                Commencer la visite guidée
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/exhibitions"
                className="inline-flex items-center justify-center gap-3 border border-[#FBF5D2]/55 px-6 py-4 text-xs font-bold tracking-[0.12em] text-[#FBF5D2] uppercase transition-colors hover:bg-[#FBF5D2] hover:text-[#441004]"
              >
                Découvrir les expositions
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="collections" className="bg-[#FBF5D2] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#79380B]/20 pb-7 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-bold tracking-[0.24em] text-[#AD6D15] uppercase">
                Sélection du musée
              </p>
              <h2 className="font-display mt-3 text-4xl font-medium sm:text-5xl">
                Expositions en lumière
              </h2>
            </div>
            <Link
              href="/exhibitions"
              className="inline-flex items-center gap-2 border-b border-[#79380B] pb-1 text-xs font-bold tracking-[0.12em] text-[#79380B] uppercase"
            >
              Voir toutes les expositions
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {publishedGalleries.length > 0 ? (
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {featuredGalleries.map((gallery, index) => {
                const isSalle2 = isSalle2Gallery(gallery);
                const isCarteAnomaly = index === carteAnomalyIndex && !isSalle2;
                const cardInner = (
                  <Link href={`/exhibitions/${gallery.slug}`} className="block">
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#FEE39F]">
                      {isSalle2 ? (
                        <AnomalieOmbre className="h-full w-full [&>svg]:h-full [&>svg]:w-full" />
                      ) : gallery.cover_image_url ? (
                        <Image
                          src={gallery.cover_image_url}
                          alt=""
                          fill
                          sizes="(max-width: 1024px) 100vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                        />
                      ) : (
                        <div className="absolute inset-0 grid place-items-center">
                          <Layers3 className="h-10 w-10 text-[#79380B]/35" />
                        </div>
                      )}
                    </div>
                    <p className="mt-5 text-[10px] font-bold tracking-[0.18em] text-[#AD6D15] uppercase">
                      {gallery.category}
                      {gallery.era_start && gallery.era_end
                        ? ` · ${gallery.era_start}—${gallery.era_end}`
                        : ""}
                    </p>
                    <h3 className="font-display mt-2 text-3xl font-medium leading-tight transition-colors group-hover:text-[#79380B]">
                      {gallery.title}
                    </h3>
                    {gallery.description && (
                      <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#441004]/70">
                        {getFirstSentence(gallery.description)}
                      </p>
                    )}
                  </Link>
                );

                return (
                  <motion.article
                    key={gallery.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: index * 0.06 }}
                    className="group"
                  >
                    {isCarteAnomaly ? (
                      <AnomalieCarte className="h-full border border-[#79380B]/15 bg-[#FBF5D2] p-4">
                        {cardInner}
                      </AnomalieCarte>
                    ) : (
                      <div
                        className={`h-full border border-[#79380B]/15 bg-[#FBF5D2] p-4 ${CARTE_NORMALE}`}
                      >
                        {cardInner}
                      </div>
                    )}
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <p className="mt-10 border-l-2 border-[#EFBB55] pl-5 text-sm leading-7 text-[#441004]/70">
              Les expositions choisies pour la visite apparaîtront ici bientôt.
            </p>
          )}
        </div>
      </section>

      <section className="bg-[#441004] px-5 py-16 text-[#FBF5D2] sm:px-8 lg:px-12 lg:py-20">
        <div className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-[1fr_1.25fr] lg:items-center">
          <div>
            <p className="text-[10px] font-bold tracking-[0.24em] text-[#EFBB55] uppercase">
              Ligne du temps
            </p>
            <h2 className="font-display mt-3 text-4xl font-medium sm:text-6xl">
              Quarante ans à explorer
            </h2>
          </div>
          {milestones.length > 0 ? (
            <div className="grid grid-cols-2 border-l border-[#FBF5D2]/20 sm:grid-cols-4">
              {milestones.map((milestone) => (
                <Link
                  key={milestone.id}
                  href={`/timeline#milestone-${milestone.id}`}
                  className="border-r border-t border-[#FBF5D2]/20 p-5 sm:border-t-0"
                >
                  <Clock3 className="mb-8 h-5 w-5 text-[#EFBB55]" />
                  <span className="font-display block text-3xl">
                    {milestone.year_start === milestone.year_end
                      ? milestone.year_start
                      : `${milestone.year_start}–${milestone.year_end}`}
                  </span>
                  <span className="mt-2 block line-clamp-2 text-xs leading-5 text-[#FBF5D2]/65">
                    {milestone.title}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[#FBF5D2]/70">
              Aucun jalon chronologique n’est encore publié.
            </p>
          )}
        </div>
      </section>

      <section id="vision" className="bg-[#FEE39F] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[1fr_1fr] lg:items-center">
          <div>
            <p className="text-[10px] font-bold tracking-[0.24em] text-[#79380B] uppercase">
              Lecture documentaire
            </p>
            <h2 className="font-display mt-3 max-w-xl text-4xl font-medium sm:text-6xl">
              Interroger le musée, vérifier les sources
            </h2>
          </div>
          <div className="border-l border-[#79380B]/30 pl-7 sm:pl-10">
            <BookOpen className="h-7 w-7 text-[#79380B]" />
            <p className="mt-6 max-w-xl text-base leading-8 text-[#441004]/80">
              Posez vos questions sur les collections : l’assistant vous
              répond à partir des archives, cite ses sources et distingue les
              faits réels des scénarios fictifs.
            </p>
            <Link
              href="/assistant"
              className="mt-7 inline-flex items-center gap-3 bg-[#79380B] px-6 py-4 text-xs font-bold tracking-[0.12em] text-[#FBF5D2] uppercase transition-colors hover:bg-[#441004]"
            >
              Interroger l’assistant
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section
        id="casse-musee"
        className="bg-[#FEE39F] px-5 py-16 sm:px-8 lg:px-12"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="text-[10px] font-bold tracking-[0.24em] text-[#79380B] uppercase">
              Le jeu du musée
            </p>
            <h2 className="font-display mt-2 text-4xl font-medium text-[#441004] sm:text-5xl">
              Casse-Musée
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#441004]/75">
              Un casse-briques où les briques représentent le contenu du musée.
              La partie est une simulation : les collections et les données
              restent intactes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("casse-musee:open"))}
            className="inline-flex min-h-12 items-center gap-3 bg-[#79380B] px-6 py-3 text-xs font-bold tracking-[0.12em] text-[#FBF5D2] uppercase transition-colors hover:bg-[#441004] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#441004]"
          >
            Jouer au Casse-Musée
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      <section className="border-t border-[#79380B]/15 bg-[#FBF5D2]">
        <div className="mx-auto grid max-w-[1440px] grid-cols-3 divide-x divide-[#79380B]/15 px-5 sm:px-8 lg:px-12">
          {[
            [publishedExhibitions, "Expositions publiées"],
            [totalArtifacts, "Œuvres cataloguées"],
            [totalDocuments, "Documents archivés"],
          ].map(([value, label]) => (
            <div key={String(label)} className="px-3 py-10 text-center sm:px-8 sm:py-14">
              <span className="font-display block text-4xl text-[#79380B] sm:text-6xl">
                {value}
              </span>
              <span className="mt-2 block text-[9px] font-bold tracking-[0.16em] text-[#441004]/65 uppercase sm:text-[11px]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
