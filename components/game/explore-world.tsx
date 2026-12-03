"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Box, Compass, Sparkles } from "lucide-react";
import type { ExhibitionWorldNode } from "@/types/museum";
import { DiscoveryJournalDrawer } from "./discovery-journal";
import { useDiscoveryJournal } from "@/lib/game/use-journal";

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
      <div className="mx-auto my-10 max-w-3xl border border-dashed border-[#C6C6C6] bg-[#F6F6F6] p-10 text-center">
        <Compass className="mx-auto h-8 w-8 text-[#007A7C]" />
        <p className="font-display mt-4 text-2xl font-normal text-black">
          Carte non encore curatée
        </p>
        <p className="mt-2 text-sm text-[#5A5A5A]">
          Publiez des expositions dans Supabase pour les faire apparaître dans
          le monde interactif.
        </p>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link
          href="/"
          className="font-louvre-label inline-flex items-center gap-2 rounded-full border border-[#C6C6C6] bg-white px-4 py-2 text-[11px] font-medium tracking-[0.12em] text-[#333333] uppercase transition-colors hover:border-black hover:text-black"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Entrée principale
        </Link>
        <DiscoveryJournalDrawer
          totalArtifacts={totalArtifacts}
          totalZones={nodes.length}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <section className="relative min-h-[520px] overflow-hidden border border-[#E5E5E5] bg-[#F6F6F6] sm:min-h-[620px]">
          <div className="museum-grid-bg absolute inset-0 opacity-70" />
          <div className="absolute inset-x-0 top-0 z-10 flex items-start justify-between border-b border-[#E5E5E5] bg-white/90 px-6 py-4">
            <div>
              <p className="font-louvre-label text-[10px] font-semibold tracking-[0.2em] text-[#007A7C] uppercase">
                Index spatial du musée
              </p>
              <p className="mt-0.5 text-sm text-[#333333]">
                Sélectionnez une galerie à explorer
              </p>
            </div>
            <span className="font-louvre-label rounded-full border border-[#007A7C]/35 bg-[#EEF7F7] px-3 py-1 text-[10px] font-semibold tracking-[0.12em] text-[#005F61] uppercase">
              {nodes.length} zones actives
            </span>
          </div>

          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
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
                  stroke={node.is_speculative ? "#C5A059" : "#007A7C"}
                  strokeWidth="0.22"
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
                initial={{ opacity: 0, scale: 0.75 }}
                animate={{ opacity: 1, scale: active ? 1.08 : 1 }}
                transition={{ delay: index * 0.06 }}
                onClick={() => selectNode(node)}
                className="group absolute z-10 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center"
                style={{ left: `${node.map_x}%`, top: `${node.map_y}%` }}
                aria-label={`Explorer ${node.title}`}
              >
                <span
                  className={`relative flex h-14 w-14 items-center justify-center rounded-full border-2 transition-colors sm:h-16 sm:w-16 ${
                    active
                      ? "border-[#007A7C] bg-[#007A7C] text-white shadow-md"
                      : node.is_speculative
                        ? "border-[#C5A059] bg-white text-[#7A5610] group-hover:border-black group-hover:text-black"
                        : "border-[#1A1A1A] bg-white text-[#1A1A1A] group-hover:border-[#007A7C] group-hover:text-[#007A7C]"
                  }`}
                >
                  {discovered ? (
                    <Sparkles className="h-5 w-5" />
                  ) : (
                    <Box className="h-5 w-5" />
                  )}
                  <span className="font-louvre-label absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white bg-black px-1 text-[9px] font-semibold text-white">
                    {node.artifacts.length}
                  </span>
                </span>
                <span
                  className={`font-louvre-label mt-2 max-w-32 border px-2.5 py-1 text-center text-[9px] font-semibold leading-tight tracking-wider uppercase ${
                    active
                      ? "border-black bg-black text-white"
                      : "border-[#C6C6C6] bg-white text-[#1A1A1A]"
                  }`}
                >
                  {node.zone_code}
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
              className="flex min-h-[520px] flex-col border border-[#E5E5E5] bg-white p-6 sm:p-7"
            >
              <img
                src={selected.cover_image_url}
                alt={selected.title}
                className="aspect-[16/9] w-full border border-[#E5E5E5] object-cover"
              />
              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-louvre-label rounded-full border border-[#E5E5E5] bg-[#F6F6F6] px-3 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#1A1A1A] uppercase">
                    {selected.zone_code}
                  </span>
                  <span
                    className={`font-louvre-label rounded-full border px-3 py-0.5 text-[10px] font-semibold tracking-[0.12em] uppercase ${
                      selected.is_speculative
                        ? "border-[#C5A059]/60 bg-[#FAF4E6] text-[#7A5610]"
                        : "border-[#007A7C]/35 bg-[#EEF7F7] text-[#005F61]"
                    }`}
                  >
                    {selected.is_speculative
                      ? "Vision spéculative"
                      : "Corpus documenté"}
                  </span>
                </div>
                <h1 className="font-display mt-4 text-3xl font-normal text-black">
                  {selected.title}
                </h1>
                <p className="mt-3 line-clamp-5 text-sm leading-6 text-[#333333]">
                  {selected.description}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-3 text-xs">
                <div className="border border-[#E5E5E5] bg-[#F6F6F6] p-3.5">
                  <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                    Horizons
                  </p>
                  <p className="font-display mt-1 text-lg font-medium text-black">
                    {selected.era_start}–{selected.era_end}
                  </p>
                </div>
                <div className="border border-[#E5E5E5] bg-[#F6F6F6] p-3.5">
                  <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                    Archives
                  </p>
                  <p className="font-display mt-1 text-lg font-medium text-[#007A7C]">
                    {selected.documents.length} fichiers
                  </p>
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
                  className="font-louvre-label flex items-center justify-between rounded-full bg-black px-6 py-3.5 text-xs font-semibold tracking-[0.14em] text-white uppercase transition-colors hover:bg-[#007A7C]"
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
