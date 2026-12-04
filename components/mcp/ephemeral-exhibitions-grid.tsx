"use client";

import { Calendar, ExternalLink, Sparkles, Trash2, X } from "lucide-react";
import { useMcpBridge } from "@/components/mcp/mcp-bridge-provider";

export function EphemeralExhibitionsGrid() {
  const {
    ephemeralExhibitions,
    removeEphemeralExhibition,
    clearEphemeralExhibitions,
  } = useMcpBridge();

  if (ephemeralExhibitions.length === 0) {
    return null;
  }

  return (
    <section
      id="mcp-ephemeral-exhibitions"
      aria-labelledby="mcp-ephemeral-heading"
      className="mt-8 rounded-3xl border border-[#AD6D15]/45 bg-[#FEE39F]/35 p-6 shadow-[0_16px_36px_-28px_rgba(68,16,4,0.35)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#79380B]/20 pb-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[0.18em] text-[#79380B] uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            Scénographie IA en direct (MCP)
          </p>
          <h2
            id="mcp-ephemeral-heading"
            className="font-display mt-1 text-3xl font-semibold text-[#441004]"
          >
            Expositions Éphémères IA ({ephemeralExhibitions.length})
          </h2>
        </div>
        <button
          type="button"
          onClick={clearEphemeralExhibitions}
          className="inline-flex items-center gap-1.5 border border-[#79380B]/30 bg-[#FBF5D2] px-3 py-1.5 text-xs font-semibold text-[#79380B] transition hover:bg-[#79380B] hover:text-[#FBF5D2]"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Tout effacer
        </button>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {ephemeralExhibitions.map((expo) => (
          <article
            key={expo.id}
            className="flex flex-col justify-between rounded-2xl border border-[#79380B]/25 bg-white/75 p-6 shadow-[0_12px_30px_-24px_rgba(68,16,4,0.26)]"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="border border-[#79380B]/30 bg-[#FEE39F] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#79380B] uppercase">
                  {expo.thematique}
                </span>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 border border-[#AD6D15] bg-[#79380B] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#FBF5D2] uppercase">
                    <Sparkles className="h-3 w-3" />
                    {expo.statut}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeEphemeralExhibition(expo.id)}
                    aria-label={`Retirer ${expo.exposition}`}
                    className="p-1 text-[#441004]/50 hover:text-[#9B2226]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="font-display mt-4 text-2xl font-semibold leading-snug text-[#441004]">
                {expo.exposition}
              </h3>

              <div className="mt-4 border-l-2 border-[#AD6D15] bg-[#FEE39F]/45 px-3 py-2.5">
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#79380B] uppercase">
                  Objet phare
                </p>
                <p className="mt-0.5 font-display text-lg font-semibold text-[#441004]">
                  {expo.objet}
                </p>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#441004]/75">
                {expo.resume}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#79380B]/15 pt-4 text-xs text-[#441004]/65">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#79380B]">
                <Calendar className="h-3.5 w-3.5 text-[#AD6D15]" />
                Année {expo.annee}
              </span>
              <a
                href={expo.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#79380B] hover:underline"
              >
                Source officielle
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
