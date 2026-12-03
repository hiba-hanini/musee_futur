"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Compass, Sparkles } from "lucide-react";
import type { TimelineMilestone } from "@/types/museum";
import type { MuseumHomeGallery } from "@/lib/services/museum-catalog";
import { getFrenchZoneLabel } from "@/lib/museum/presentation";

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
  const router = useRouter();
  const [hoveredDoor, setHoveredDoor] = React.useState<"guided" | "explore" | null>(
    null
  );
  const [activeYearIndex, setActiveYearIndex] = React.useState(3);
  const [portalTransition, setPortalTransition] = React.useState<
    "guided" | "explore" | null
  >(null);

  const years =
    milestones.length > 0
      ? milestones.map((m) => ({
          label: `${m.year_start}`,
          period: m.period_code,
          title: m.title,
          speculative: m.is_speculative,
        }))
      : [
          { label: "2006", period: "2006-2010", title: "Les prémices d'un monde connecté", speculative: false },
          { label: "2016", period: "2016-2020", title: "L'intelligence artificielle au quotidien", speculative: false },
          { label: "2026", period: "2026-2030", title: "L'émergence d'une société intelligente", speculative: true },
          { label: "2046", period: "2041-2046", title: "Imaginer le futur", speculative: true },
        ];

  const safeIndex = Math.min(activeYearIndex, years.length - 1);
  const activeEra = years[safeIndex];
  const galleriesInPreparation = galleries.filter(
    (gallery) => gallery.status === "draft"
  ).length;

  function enterPortal(mode: "guided" | "explore") {
    setPortalTransition(mode);
    setTimeout(() => {
      router.push(mode === "guided" ? "/guided" : "/explore");
    }, 520);
  }

  return (
    <div className="relative flex min-h-[calc(100vh-3.5rem)] flex-col justify-between px-4 pt-8 pb-10 sm:px-6 lg:px-8">
      {/* Portal Transition Overlay */}
      <AnimatePresence>
        {portalTransition && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02050f]/95 backdrop-blur-xl"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.6, 1.15, 1.5], opacity: [0, 1, 0.9] }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className={`h-44 w-44 rounded-full border-2 ${
                portalTransition === "guided"
                  ? "border-cyan-300 shadow-[0_0_90px_rgba(34,211,238,0.8)]"
                  : "border-violet-400 shadow-[0_0_90px_rgba(168,85,247,0.8)]"
              }`}
            />
            <p className="font-mono mt-6 text-xs tracking-[0.35em] text-cyan-200 uppercase">
              {portalTransition === "guided"
                ? "Calibration temporelle • 2006 → 2046"
                : "Ouverture de la carte du musée"}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Titre central et chronologie interactive 2006–2046 */}
      <div className="relative z-10 mx-auto w-full max-w-6xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-1 font-mono text-[11px] tracking-[0.24em] text-cyan-200 uppercase">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span>40 ans d&apos;innovation et d&apos;imagination</span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-[0.06em] text-white sm:text-6xl lg:text-7xl">
            MUSÉE{" "}
            <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
              2006–2046
            </span>
          </h1>
        </motion.div>

        {/* Barre chronologique interactive */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="mx-auto mt-7 max-w-4xl rounded-2xl border border-white/10 bg-slate-950/65 px-4 py-3.5 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
            {years.map((item, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={item.period}
                  type="button"
                  onMouseEnter={() => setActiveYearIndex(idx)}
                  onFocus={() => setActiveYearIndex(idx)}
                  onClick={() => setActiveYearIndex(idx)}
                  aria-pressed={active}
                  aria-label={`${item.label}, ${item.title}`}
                  className={`group relative flex shrink-0 flex-col items-center rounded-xl px-2.5 py-1.5 transition-all cursor-pointer ${
                    active
                      ? "bg-white/10 text-white"
                      : "text-slate-500 hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full transition-all ${
                      active
                        ? item.speculative
                          ? "bg-violet-400 shadow-[0_0_12px_rgba(168,85,247,0.9)] scale-125"
                          : "bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.9)] scale-125"
                        : "bg-slate-600"
                    }`}
                  />
                  <span className="font-mono mt-1.5 text-[11px] font-semibold">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
          {activeEra && (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-2.5 text-left text-xs">
              <div className="flex items-center gap-2">
                <span className="font-mono text-cyan-300">
                  {activeEra.period}
                </span>
                <span className="text-slate-300">{activeEra.title}</span>
              </div>
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                  activeEra.speculative
                    ? "border-violet-400/35 bg-violet-500/10 text-violet-200"
                    : "border-cyan-400/35 bg-cyan-400/10 text-cyan-200"
                }`}
              >
                {activeEra.speculative
                  ? "Scénario spéculatif"
                  : "Fait documenté"}
              </span>
            </div>
          )}
        </motion.div>
      </div>

      {/* Les deux portes interactives */}
      <div className="relative z-10 mx-auto my-8 grid w-full max-w-6xl gap-6 lg:grid-cols-2 lg:gap-8">
        {/* Porte chronologique */}
        <motion.button
          type="button"
          onClick={() => enterPortal("guided")}
          onMouseEnter={() => setHoveredDoor("guided")}
          onMouseLeave={() => setHoveredDoor(null)}
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          whileHover={{ y: -6 }}
          className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 text-left transition-all duration-300 cursor-pointer sm:p-9 ${
            hoveredDoor === "explore"
              ? "border-white/8 bg-slate-950/55 opacity-75"
              : "border-cyan-400/35 bg-gradient-to-br from-[#071529]/90 via-[#040c1a]/95 to-[#030712]/95 shadow-[0_25px_80px_-25px_rgba(34,211,238,0.4)]"
          }`}
        >
          {/* Portal Vortex Geometry */}
          <div className="pointer-events-none absolute -top-12 -right-12 h-64 w-64 opacity-60 transition-transform duration-700 group-hover:scale-110">
            <motion.svg
              viewBox="0 0 240 240"
              className="h-full w-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
            >
              <circle
                cx="120"
                cy="120"
                r="102"
                fill="none"
                stroke="#22d3ee"
                strokeOpacity="0.4"
                strokeWidth="1.5"
                strokeDasharray="10 8"
              />
              <circle
                cx="120"
                cy="120"
                r="76"
                fill="none"
                stroke="#3b82f6"
                strokeOpacity="0.65"
                strokeWidth="2"
                strokeDasharray="24 10"
              />
              <circle
                cx="120"
                cy="120"
                r="46"
                fill="#22d3ee"
                fillOpacity="0.1"
                stroke="#22d3ee"
                strokeWidth="1.5"
              />
            </motion.svg>
          </div>

          <div className="relative z-10 space-y-5">
            <div className="flex flex-col items-start gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/15 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-cyan-200 uppercase">
                <Clock className="h-3.5 w-3.5" />
                Porte 01 • Voyage chronologique
              </span>
              <span className="font-mono text-xs text-cyan-200">
                2006 → 2046
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white transition-colors group-hover:text-cyan-200 sm:text-3xl">
                PARCOURIR LA VISITE GUIDÉE
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Laissez le temps défiler. Découvrez quarante ans d&apos;innovation,
                de transformations et d&apos;imagination.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 flex flex-col items-stretch gap-4 border-t border-cyan-400/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] text-slate-300">
              <span>8 ères cinématiques</span>
              <span aria-hidden="true">•</span>
              <span>Lecture automatique et commandes</span>
            </div>
            <span className="inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold tracking-wider text-slate-950 uppercase transition-transform group-hover:translate-x-1">
              Commencer la visite
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </motion.button>

        {/* Porte d'exploration libre */}
        <motion.button
          type="button"
          onClick={() => enterPortal("explore")}
          onMouseEnter={() => setHoveredDoor("explore")}
          onMouseLeave={() => setHoveredDoor(null)}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.65, delay: 0.25 }}
          whileHover={{ y: -6 }}
          className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 text-left transition-all duration-300 cursor-pointer sm:p-9 ${
            hoveredDoor === "guided"
              ? "border-white/8 bg-slate-950/55 opacity-75"
              : "border-violet-400/35 bg-gradient-to-br from-[#160b2b]/90 via-[#09091c]/95 to-[#030712]/95 shadow-[0_25px_80px_-25px_rgba(168,85,247,0.4)]"
          }`}
        >
          {/* Motif décoratif de la porte d'exploration */}
          <div className="pointer-events-none absolute -top-6 -right-6 h-64 w-64 opacity-65 transition-transform duration-700 group-hover:scale-110">
            <svg viewBox="0 0 240 240" className="h-full w-full" fill="none">
              <polygon
                points="120,20 215,75 215,175 120,220 25,175 25,75"
                stroke="#a855f7"
                strokeOpacity="0.45"
                strokeWidth="1.5"
              />
              <polygon
                points="120,46 190,88 190,162 120,196 50,162 50,88"
                stroke="#22d3ee"
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
              <polygon
                points="120,76 160,100 160,145 120,168 80,145 80,100"
                fill="#a855f7"
                fillOpacity="0.14"
                stroke="#c084fc"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          <div className="relative z-10 space-y-5">
            <div className="flex flex-col items-start gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/40 bg-violet-500/15 px-3 py-1 font-mono text-[11px] font-semibold tracking-widest text-violet-200 uppercase">
                <Compass className="h-3.5 w-3.5" />
                Porte 02 • Exploration libre
              </span>
              <span className="font-mono text-xs text-violet-200">
                {publishedExhibitions} galeries ouvertes
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-white transition-colors group-hover:text-violet-200 sm:text-3xl">
                EXPLORER LE MUSÉE
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
                Votre parcours, vos choix. Explorez le musée à votre rythme.
              </p>
            </div>
          </div>

          <div className="relative mt-8 flex items-center justify-between border-t border-violet-400/15 pt-5">
            <div className="flex items-center gap-3 font-mono text-[11px] text-slate-400">
              <span>Carte interactive</span>
              <span>•</span>
              <span>Cartes et journal</span>
            </div>
            <span className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-400 to-cyan-300 px-4 py-2 text-xs font-bold tracking-wider text-slate-950 uppercase transition-transform group-hover:translate-x-1">
              Ouvrir la carte
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </motion.button>
      </div>

      <section
        id="collections"
        aria-labelledby="collections-heading"
        className="relative z-10 mx-auto mb-10 w-full max-w-6xl"
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-300 uppercase">
              Collection permanente
            </p>
            <h2
              id="collections-heading"
              className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl"
            >
              Les galeries du musée
            </h2>
          </div>
          <span className="text-xs text-slate-300">
            {publishedExhibitions} ouvertes
            {galleriesInPreparation > 0 &&
              ` · ${galleriesInPreparation} en préparation`}
          </span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {galleries.map((gallery) => {
            const content = (
              <>
                <img
                  src={gallery.cover_image_url}
                  alt={`Visuel de l'exposition « ${gallery.title} »`}
                  loading="lazy"
                  className="aspect-[16/9] w-full rounded-xl border border-white/10 object-cover"
                />
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] tracking-wider text-cyan-200 uppercase">
                    {getFrenchZoneLabel(gallery.zone_code)}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] ${
                      gallery.status === "published"
                        ? "border-emerald-400/30 text-emerald-200"
                        : "border-amber-400/30 text-amber-200"
                    }`}
                  >
                    {gallery.status === "published" ? "Ouverte" : "En préparation"}
                  </span>
                </div>
                <h3 className="font-display mt-2 text-lg font-semibold leading-snug text-white">
                  {gallery.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  {gallery.description}
                </p>
                <div className="mt-4 border-t border-white/10 pt-3">
                  <p className="font-mono text-[10px] tracking-wider text-violet-200 uppercase">
                    Artefacts phares
                  </p>
                  {gallery.artifacts.length > 0 ? (
                    <ul className="mt-2 space-y-1.5 text-xs leading-5 text-slate-200">
                      {gallery.artifacts.map((artifact) => (
                        <li key={artifact.id}>{artifact.title}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-xs leading-5 text-slate-300">
                      Aucun artefact associé à cette fiche dans la base.
                    </p>
                  )}
                </div>
                {gallery.status === "published" && (
                  <span className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-cyan-200">
                    Découvrir cette galerie
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                )}
              </>
            );

            return (
              <article
                key={gallery.id}
                className="glass-panel glass-panel-hover rounded-2xl p-4"
              >
                {gallery.status === "published" ? (
                  <Link
                    href={`/exhibitions/${gallery.slug}`}
                    className="block rounded-xl"
                    aria-label={`Découvrir la galerie ${gallery.title}`}
                  >
                    {content}
                  </Link>
                ) : (
                  <div>{content}</div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Indicateurs du musée */}
      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/8 pt-4 font-mono text-[11px] text-slate-500">
        <div className="flex flex-wrap items-center gap-4">
          <span>
            <strong className="text-slate-200">{publishedExhibitions}</strong>{" "}
            galeries ouvertes
          </span>
          <span>
            <strong className="text-cyan-300">{totalArtifacts}</strong>{" "}
            artefacts des galeries ouvertes
          </span>
          <span>
            <strong className="text-violet-300">{totalDocuments}</strong>{" "}
            archives documentaires
          </span>
        </div>
        <span>
          Faits documentés (2006–2025) et visions spéculatives (2026–2046)
        </span>
      </div>
    </div>
  );
}
