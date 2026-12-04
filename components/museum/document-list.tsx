import { ExternalLink, FileCode2, FileText, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateFr } from "@/lib/utils";
import {
  getDocumentDisplayTitle,
  getRealityBadgeVariant,
  getRealityLabelFromDocumentContent,
  type RealityLabel,
} from "@/lib/museum/reality";
import { getCorpusDocumentDuplicateNote } from "@/lib/museum/corpus";
import type { DocumentProcessingStatus, MuseumDocument } from "@/types/museum";

const processingLabels: Record<
  DocumentProcessingStatus,
  { label: string; variant: "emerald" | "cyan" | "violet" | "amber" | "rose" | "slate" }
> = {
  pending: { label: "En attente", variant: "slate" },
  uploaded: { label: "Archivé (prêt RAG)", variant: "cyan" },
  processing: { label: "Traitement en cours", variant: "amber" },
  extracted: { label: "Texte extrait", variant: "blue" as "cyan" },
  chunked: { label: "Découpé", variant: "violet" },
  indexed: { label: "Indexé pgvector", variant: "emerald" },
  failed: { label: "Erreur", variant: "rose" },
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
          <p className="text-xs font-semibold tracking-[0.2em] text-cyan-300 uppercase">
            Corpus documentaire
          </p>
          <h2 className="font-display mt-1 text-2xl font-semibold text-white">
            {title}
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
          <Sparkles className="h-3.5 w-3.5 text-violet-300" />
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
              className="glass-panel flex flex-col justify-between rounded-2xl p-5"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                      {doc.file_type === "pdf" ? (
                        <FileText className="h-4.5 w-4.5" />
                      ) : (
                        <FileCode2 className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <div>
                      <span className="font-mono text-[11px] text-slate-400 uppercase">
                        {doc.file_type}
                      </span>
                      <h3 className="font-display text-base font-semibold text-white">
                        {getDocumentDisplayTitle(doc.title, realityLabel)}
                      </h3>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    <Badge variant={getRealityBadgeVariant(realityLabel)}>
                      {realityLabel}
                    </Badge>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                </div>

                {doc.description && (
                  <p className="text-sm leading-relaxed text-slate-400">
                    {doc.description}
                  </p>
                )}
                {duplicateNote && (
                  <p className="border-l-2 border-amber-400/70 pl-3 text-xs leading-5 text-amber-100/80">
                    Doublon vérifié : {duplicateNote}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-3.5 text-xs">
                <span className="text-slate-500">
                  Ajouté le {formatDateFr(doc.created_at)}
                </span>
                {doc.file_url && realityLabel !== "Fiction 2046" ? (
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                  >
                    Consulter la source
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <span className="text-right text-slate-400">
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
