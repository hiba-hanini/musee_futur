"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Box, Compass, Sparkles } from "lucide-react";
import type { ExhibitionWorldNode } from "@/types/museum";
import { DiscoveryJournalDrawer } from "./discovery-journal";
import { useDiscoveryJournal } from "@/lib/game/use-journal";
import { getFrenchZoneLabel } from "@/lib/museum/presentation";

interface ExploreWorldProps {
  nodes: ExhibitionWorldNode[];
}

export function ExploreWorld({ nodes }: ExploreWorldProps) {
  const [selectedId, setSelectedId] = React.useState(nodes[0]?.id ?? null);
  const { recordDiscovery, isDiscovered } = useDiscoveryJournal();
  const selected = nodes.find((node) => node.id === selectedId) ?? null;

  function selectNode(node: ExhibitionWorldNode) {
    setSelectedId(node.id);
    recordDiscovery({
      id: node.id,
      type: "zone",
      title: node.title,
      subtitle: `${node.zone_code} • ${node.era_start}–${node.era_end}`,
    });
  }

  const totalArtifacts = nodes.reduce(
    (total, node) => total + node.artifacts.length,
    0
  );

  if (nodes.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-3xl border border-dashed border-white/15 bg-slate-950/70 p-10 text-center">
        <Compass className="mx-auto h-8 w-8 text-violet-300" />
        <p className="font-display mt-4 text-xl text-white">Carte non encore curatée</p>
        <p className="mt-2 text-sm text-slate-400">
          Publiez des expositions dans Supabase pour les faire apparaître dans
          le monde interactif.
        </p>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-300 hover:border-violet-400/40 hover:text-violet-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Entrée principale
        </Link>
        <DiscoveryJournalDrawer totalArtifacts={totalArtifacts} totalZones={nodes.length} />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="relative min-h-[520px] overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 sm:min-h-[620px]">
          <div className="museum-grid-bg absolute inset-0 opacity-50" />
          <div className="absolute inset-x-0 top-0 flex items-start justify-between p-5">
            <div>
              <p className="font-mono text-[10px] tracking-[0.22em] text-violet-300 uppercase">
                Carte spatiale du musée
              </p>
              <p className="mt-1 text-sm text-slate-300">Sélectionnez une zone à explorer</p>
            </div>
            <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 font-mono text-[10px] text-cyan-200">
              {nodes.length} galeries ouvertes
            </span>
          </div>

          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {nodes.map((node, index) => {
              const next = nodes[(index + 1) % nodes.length];
              if (!next) return null;
              return (
                <line
                  key={`${node.id}-${next.id}`}
                  x1={node.map_x}
                  y1={node.map_y}
                  x2={next.map_x}
                  y2={next.map_y}
                  stroke={node.is_speculative ? "#a78bfa" : "#22d3ee"}
                  strokeWidth="0.18"
                  strokeDasharray="1.2 1.2"
                />
              );
            })}
          </svg>

          {nodes.map((node, index) => {
            const active = selectedId === node.id;
            const discovered = isDiscovered("zone", node.id);
            return (
              <motion.button
                key={node.id}
                type="button"
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{ opacity: 1, scale: active ? 1.08 : 1 }}
                transition={{ delay: index * 0.07 }}
                onClick={() => selectNode(node)}
                className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                style={{ left: `${node.map_x}%`, top: `${node.map_y}%` }}
                aria-label={`Explorer la galerie ${node.title}`}
              >
                <span
                  className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 backdrop-blur-md transition-all sm:h-16 sm:w-16 ${
                    active
                      ? "border-cyan-300 bg-cyan-400/20 shadow-[0_0_38px_rgba(34,211,238,0.5)]"
                      : node.is_speculative
                        ? "border-violet-400/60 bg-violet-500/15 group-hover:border-violet-300"
                        : "border-cyan-400/60 bg-cyan-500/15 group-hover:border-cyan-300"
                  }`}
                >
                  {discovered ? (
                    <Sparkles className="h-5 w-5 text-cyan-200" />
                  ) : (
                    <Box className="h-5 w-5 text-white" />
                  )}
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white/15 bg-slate-950 px-1 font-mono text-[9px] text-white">
                    {node.artifacts.length}
                  </span>
                </span>
                <span className="mt-2 max-w-28 rounded-lg border border-white/10 bg-slate-950/85 px-2 py-1 text-center font-mono text-[9px] leading-tight text-slate-200 backdrop-blur">
                  {getFrenchZoneLabel(node.zone_code)}
                </span>
              </motion.button>
            );
          })}
        </section>

        <AnimatePresence mode="wait">
          {selected && (
            <motion.aside
              key={selected.id}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              className="flex min-h-[520px] flex-col rounded-[2rem] border border-white/10 bg-[#060b1d]/90 p-5 sm:p-7"
            >
              <Image
                src={selected.cover_image_url}
                alt=""
                width={1200}
                height={600}
                sizes="(max-width: 640px) 100vw, 50vw"
                className="aspect-[16/8] w-full rounded-2xl border border-white/10 object-cover"
              />
              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-2.5 py-1 font-mono text-[9px] text-violet-200">
                    {getFrenchZoneLabel(selected.zone_code)}
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 font-mono text-[9px] ${
                    selected.is_speculative
                      ? "border-violet-400/30 text-violet-200"
                      : "border-cyan-400/30 text-cyan-200"
                  }`}>
                    {selected.is_speculative ? "Vision spéculative" : "Corpus documenté"}
                  </span>
                </div>
                <h1 className="font-display mt-4 text-2xl font-bold text-white">
                  {selected.title}
                </h1>
                <p className="mt-3 line-clamp-5 text-sm leading-6 text-slate-300">
                  {selected.description}
                </p>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 font-mono text-[10px]">
                <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                  <p className="text-slate-300">Période</p>
                  <p className="mt-1 text-cyan-200">{selected.era_start}–{selected.era_end}</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                  <p className="text-slate-300">Archives</p>
                  <p className="mt-1 text-violet-200">{selected.documents.length} fichiers</p>
                </div>
              </div>

              <div className="mt-auto pt-6">
                <Link
                  href={`/exhibitions/${selected.slug}`}
                  onClick={() =>
                    recordDiscovery({
                      id: `entry-${selected.id}`,
                      type: "document",
                      title: selected.title,
                      subtitle: "Zone d'exposition ouverte",
                    })
                  }
                  className="flex items-center justify-between rounded-xl bg-gradient-to-r from-violet-400 to-cyan-300 px-4 py-3 text-xs font-bold text-slate-950"
                >
                  Entrer dans la galerie
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
