"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Award, BookOpen, Compass, FileText, RotateCcw, Sparkles, X } from "lucide-react";
import { useDiscoveryJournal } from "@/lib/game/use-journal";

interface DiscoveryJournalModalProps {
  totalArtifacts: number;
  totalZones: number;
}

export function DiscoveryJournalDrawer({
  totalArtifacts,
  totalZones,
}: DiscoveryJournalModalProps) {
  const [open, setOpen] = React.useState(false);
  const { entries, resetJournal } = useDiscoveryJournal();

  const artifactCount = entries.filter((e) => e.type === "artifact").length;
  const zoneCount = entries.filter((e) => e.type === "zone").length;
  const docCount = entries.filter((e) => e.type === "document").length;
  const totalDiscoverable = Math.max(1, totalArtifacts + totalZones);
  const progressPct = Math.min(
    100,
    Math.round(((artifactCount + zoneCount) / totalDiscoverable) * 100)
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="font-louvre-label inline-flex cursor-pointer items-center gap-2 rounded-full border border-black bg-black px-4 py-2 text-[11px] font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:border-[#007A7C] hover:bg-[#007A7C]"
      >
        <BookOpen className="h-3.5 w-3.5 text-[#FFDB7D]" />
        <span>Journal</span>
        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-black">
          {entries.length}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/70"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-full max-w-md flex-col border-l border-[#E5E5E5] bg-white text-[#1A1A1A] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#222222] bg-black px-6 py-5 text-white">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-[#FFDB7D]" />
                  <div>
                    <h2 className="font-display text-xl font-medium text-white">
                      Journal de Découverte
                    </h2>
                    <p className="font-louvre-label text-[10px] tracking-[0.14em] text-[#C6C6C6] uppercase">
                      Cartes de connaissance collectées
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer le journal"
                  className="cursor-pointer border border-[#333333] p-1.5 text-[#C6C6C6] hover:border-white hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Progression */}
              <div className="p-6 pb-0">
                <div className="border border-[#E5E5E5] bg-[#F6F6F6] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-louvre-label text-[11px] font-semibold tracking-wider text-[#333333] uppercase">
                      Progression d&apos;exploration
                    </span>
                    <span className="font-louvre-label font-bold text-[#007A7C]">
                      {progressPct}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 overflow-hidden bg-[#E5E5E5]">
                    <div
                      className="h-full bg-[#007A7C] transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="border border-[#E5E5E5] bg-white p-2">
                      <p className="font-display text-lg font-medium text-black">
                        {zoneCount}/{totalZones}
                      </p>
                      <p className="font-louvre-label text-[9px] tracking-wider text-[#5A5A5A] uppercase">
                        Zones
                      </p>
                    </div>
                    <div className="border border-[#E5E5E5] bg-white p-2">
                      <p className="font-display text-lg font-medium text-[#007A7C]">
                        {artifactCount}/{totalArtifacts}
                      </p>
                      <p className="font-louvre-label text-[9px] tracking-wider text-[#5A5A5A] uppercase">
                        Cartes
                      </p>
                    </div>
                    <div className="border border-[#E5E5E5] bg-white p-2">
                      <p className="font-display text-lg font-medium text-black">
                        {docCount}
                      </p>
                      <p className="font-louvre-label text-[9px] tracking-wider text-[#5A5A5A] uppercase">
                        Archives
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex-1 space-y-2.5 overflow-y-auto px-6 pb-4">
                {entries.length === 0 ? (
                  <div className="border border-dashed border-[#C6C6C6] bg-[#F6F6F6] p-8 text-center text-xs leading-relaxed text-[#5A5A5A]">
                    Explorez les zones du musée, inspectez les artefacts et
                    ouvrez les archives pour débloquer vos premières cartes de
                    connaissance.
                  </div>
                ) : (
                  entries.map((entry) => (
                    <div
                      key={`${entry.type}-${entry.id}`}
                      className="border border-[#E5E5E5] bg-[#F6F6F6] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-louvre-label inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
                          {entry.type === "zone" && <Compass className="h-3 w-3" />}
                          {entry.type === "artifact" && <Sparkles className="h-3 w-3" />}
                          {entry.type === "document" && <FileText className="h-3 w-3" />}
                          {entry.type === "era" && <Award className="h-3 w-3" />}
                          {entry.type}
                        </span>
                        <span className="font-louvre-label text-[9px] tracking-wider text-[#5A5A5A] uppercase">
                          Débloquée
                        </span>
                      </div>
                      <p className="font-display mt-1 text-base font-medium text-black">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[#5A5A5A]">
                        {entry.subtitle}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {entries.length > 0 && (
                <div className="border-t border-[#E5E5E5] p-6 pt-4">
                  <button
                    type="button"
                    onClick={resetJournal}
                    className="font-louvre-label inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#C6C6C6] py-2.5 text-[11px] font-semibold tracking-wider text-[#333333] uppercase transition-colors hover:border-[#9B2226] hover:bg-[#FBEAEA] hover:text-[#9B2226]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Réinitialiser le journal
                  </button>
                </div>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
