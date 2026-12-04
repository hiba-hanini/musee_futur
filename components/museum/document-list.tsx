import { ExternalLink, FileCode2, FileText, Sparkles } from "lucide-react";
import { formatDateFr } from "@/lib/utils";
import {
  getDocumentDisplayTitle,
  getRealityLabelFromDocumentContent,
  type RealityLabel,
} from "@/lib/museum/reality";
import { getCorpusDocumentDuplicateNote } from "@/lib/museum/corpus";
import type { DocumentProcessingStatus, MuseumDocument } from "@/types/museum";

const processingLabels: Record<
  DocumentProcessingStatus,
  { label: string; className: string }
> = {
  pending: { label: "En attente", className: "border-[#79380B]/25 bg-white/60 text-[#79380B]" },
  uploaded: { label: "Archivé (prêt RAG)", className: "border-[#AD6D15]/35 bg-[#FEE39F]/45 text-[#79380B]" },
  processing: { label: "Traitement en cours", className: "border-[#AD6D15]/45 bg-[#EFBB55]/20 text-[#79380B]" },
  extracted: { label: "Texte extrait", className: "border-[#79380B]/30 bg-[#FBF5D2] text-[#79380B]" },
  chunked: { label: "Découpé", className: "border-[#79380B]/25 bg-[#FBF5D2] text-[#79380B]" },
  indexed: { label: "", className: "" },
  failed: { label: "Erreur", className: "border-[#9B2226]/30 bg-rose-100/70 text-[#9B2226]" },
};

const realityBadgeClasses: Record<RealityLabel, string> = {
  "Réel": "border-emerald-800/25 bg-emerald-100/60 text-emerald-950",
  "Fiction 2046": "border-[#AD6D15]/40 bg-[#FEE39F]/55 text-[#79380B]",
  "Statut à vérifier": "border-[#79380B]/25 bg-white/60 text-[#79380B]",
};

interface DocumentListProps {
  documents: Array<
    MuseumDocument & {
      reality_label?: RealityLabel;
      corpus_external_id?: string;
    }
  >;
  title?: string;
}

export function DocumentList({
  documents,
  title = "Documents et archives associées",
}: DocumentListProps) {
  if (documents.length === 0) {
    return null;
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#AD6D15] uppercase">
            Corpus documentaire
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-[#441004]">
            {title}
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-[#AD6D15]/30 bg-[#FEE39F]/45 px-3 py-1 text-xs font-medium text-[#79380B]">
          <Sparkles className="h-3.5 w-3.5 text-[#AD6D15]" />
          <span>Indexation sémantique RAG prévue en version 2</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {documents.map((doc) => {
          const status = processingLabels[doc.processing_status];
          const realityLabel =
            doc.reality_label ?? getRealityLabelFromDocumentContent(doc.content);
          const duplicateNote = getCorpusDocumentDuplicateNote(
            doc.corpus_external_id
          );
          return (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-2xl border border-[#79380B]/20 bg-white/75 p-5 shadow-[0_12px_30px_-20px_rgba(68,16,4,0.22)]"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#AD6D15]/35 bg-[#FEE39F]/55 text-[#79380B]">
                      {doc.file_type === "pdf" ? (
                        <FileText className="h-4.5 w-4.5" />
                      ) : (
                        <FileCode2 className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <div>
                      <span className="font-mono text-[11px] text-[#79380B]/70 uppercase">
                        {doc.file_type}
                      </span>
                      <h3 className="font-display text-base font-semibold text-[#441004]">
                        {getDocumentDisplayTitle(doc.title, realityLabel)}
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase ${realityBadgeClasses[realityLabel]}`}>
                      {realityLabel}
                    </span>
                    {status.label && (
                      <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase ${status.className}`}>
                        {status.label}
                      </span>
                    )}
                  </div>
                </div>

                {doc.description && (
                  <p className="text-sm leading-relaxed text-[#441004]/70">
                    {doc.description}
                  </p>
                )}
                {duplicateNote && (
                  <p className="border-l-2 border-[#AD6D15]/70 pl-3 text-xs leading-5 text-[#79380B]">
                    Doublon vérifié : {duplicateNote}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#79380B]/15 pt-3.5 text-xs">
                <span className="text-[#79380B]/65">
                  Ajouté le {formatDateFr(doc.created_at)}
                </span>
                {doc.file_url && realityLabel !== "Fiction 2046" ? (
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#79380B] transition-colors hover:text-[#AD6D15]"
                  >
                    Consulter la source
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-right text-[#79380B]/65">
                    {realityLabel === "Fiction 2046"
                      ? "Document fictif sans source réelle"
                      : "Aucune source externe renseignée"}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
