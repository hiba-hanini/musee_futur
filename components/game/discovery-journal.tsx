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
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const wasOpen = React.useRef(false);

  React.useEffect(() => {
    if (open) closeRef.current?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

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
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-violet-400/35 bg-violet-500/15 px-3.5 py-1.5 text-xs font-medium text-violet-100 backdrop-blur-md transition-all hover:border-cyan-400/50 hover:bg-cyan-400/15 cursor-pointer"
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <BookOpen className="h-3.5 w-3.5 text-cyan-300" />
        <span>Journal de découverte</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-cyan-200">
          {entries.length}
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(event) => {
                if (event.key === "Escape") setOpen(false);
              }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="discovery-journal-title"
              className="flex h-full w-full max-w-md flex-col border-l border-white/12 bg-[#040918]/95 p-6 text-slate-100 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <Award className="h-5 w-5 text-cyan-300" />
                  <div>
                    <h2
                      id="discovery-journal-title"
                      className="font-display text-lg font-semibold text-white"
                    >
                      Journal de découverte
                    </h2>
                    <p className="font-mono text-[11px] text-slate-400">
                      Cartes de connaissance collectées
                    </p>
                  </div>
                </div>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer le journal"
                  className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Progression */}
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Progression de l&apos;exploration</span>
                  <span className="font-mono font-semibold text-cyan-300">
                    {progressPct}%
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-900">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                    role="progressbar"
                    aria-label="Progression de l'exploration"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPct}
                  />
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
                  <div className="rounded-lg bg-slate-950/70 p-2">
                    <p className="text-cyan-300">
                      {zoneCount}/{totalZones}
                    </p>
                    <p className="text-slate-300">Zones</p>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2">
                    <p className="text-violet-300">
                      {artifactCount}/{totalArtifacts}
                    </p>
                    <p className="text-slate-300">Artefacts</p>
                  </div>
                  <div className="rounded-lg bg-slate-950/70 p-2">
                    <p className="text-blue-300">{docCount}</p>
                    <p className="text-slate-300">Archives</p>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex-1 space-y-2.5 overflow-y-auto pr-1">
                {entries.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/12 p-8 text-center text-xs leading-relaxed text-slate-400">
                    Explorez les zones du musée, inspectez les artefacts et
                    ouvrez les archives pour débloquer vos premières cartes de
                    connaissance.
                  </div>
                ) : (
                  entries.map((entry) => (
                    <div
                      key={`${entry.type}-${entry.id}`}
                      className="rounded-xl border border-white/10 bg-slate-950/70 p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-cyan-300 uppercase">
                          {entry.type === "zone" && <Compass className="h-3 w-3" />}
                          {entry.type === "artifact" && <Sparkles className="h-3 w-3" />}
                          {entry.type === "document" && <FileText className="h-3 w-3" />}
                          {entry.type === "era" && <Award className="h-3 w-3" />}
                          {{
                            zone: "Galerie",
                            artifact: "Artefact",
                            document: "Archive",
                            era: "Ère",
                          }[entry.type]}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">
                          Débloquée
                        </span>
                      </div>
                      <p className="font-display mt-1 text-sm font-medium text-white">
                        {entry.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {entry.subtitle}
                      </p>
                    </div>
                  ))
                )}
              </div>

              {entries.length > 0 && (
                <button
                  type="button"
                  onClick={resetJournal}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 py-2 text-xs text-slate-400 hover:border-rose-400/40 hover:text-rose-200 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Réinitialiser le journal
                </button>
              )}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
