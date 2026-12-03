import { ExternalLink, FileCode2, FileText, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateFr } from "@/lib/utils";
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
  documents: MuseumDocument[];
  title?: string;
}

export function DocumentList({
  documents,
  title = "Documents scientifiques & archives associées",
}: DocumentListProps) {
  if (documents.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="font-louvre-label text-[11px] font-semibold tracking-[0.2em] text-[#007A7C] uppercase">
            Corpus documentaire
          </p>
          <h2 className="font-display mt-1 text-3xl font-normal text-black">
            {title}
          </h2>
        </div>
        <div className="font-louvre-label inline-flex items-center gap-2 rounded-full border border-[#C5A059]/60 bg-[#FAF4E6] px-3.5 py-1.5 text-[10px] font-semibold tracking-wider text-[#7A5610] uppercase">
          <Sparkles className="h-3.5 w-3.5 text-[#7A5610]" />
          <span>Indexation sémantique RAG</span>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {documents.map((doc) => {
          const status = processingLabels[doc.processing_status];
          return (
            <div
              key={doc.id}
              className="flex flex-col justify-between rounded-none border border-[#E5E5E5] bg-white p-6 transition-colors hover:border-black"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#E5E5E5] bg-[#F6F6F6] text-[#007A7C]">
                      {doc.file_type === "pdf" ? (
                        <FileText className="h-4.5 w-4.5" />
                      ) : (
                        <FileCode2 className="h-4.5 w-4.5" />
                      )}
                    </div>
                    <div>
                      <span className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                        {doc.file_type}
                      </span>
                      <h3 className="font-display text-lg font-medium text-black">
                        {doc.title}
                      </h3>
                    </div>
                  </div>
                  <Badge variant={status.variant}>{status.label}</Badge>
                </div>

                {doc.description && (
                  <p className="text-sm leading-relaxed text-[#5A5A5A]">
                    {doc.description}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E5E5E5] pt-3.5 text-xs">
                <span className="text-[#707070]">
                  Ajouté le {formatDateFr(doc.created_at)}
                </span>
                <a
                  href={doc.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-louvre-label inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-[#007A7C] uppercase transition-colors hover:text-black"
                >
                  Consulter le fichier
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
