import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Calendar, FileText, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCorpusThemeOverlapNote } from "@/lib/museum/corpus";
import { formatDateFr, getFirstSentence } from "@/lib/utils";
import type { ExhibitionStatus, ExhibitionWithCounts } from "@/types/museum";

const statusLabel: Record<ExhibitionStatus, { label: string; variant: "emerald" | "amber" | "slate" }> = {
  published: { label: "Publiée", variant: "emerald" },
  draft: { label: "Brouillon", variant: "amber" },
  archived: { label: "Archivée", variant: "slate" },
};

interface ExhibitionCardProps {
  exhibition: ExhibitionWithCounts;
}

export function ExhibitionCard({ exhibition }: ExhibitionCardProps) {
  const statusInfo = statusLabel[exhibition.status];
  const themeOverlapNote = getCorpusThemeOverlapNote(exhibition.title);

  return (
    <Link
      href={`/exhibitions/${exhibition.slug}`}
      className="group glass-panel glass-panel-hover flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#79380B]/15 bg-[#FEE39F]">
        <Image
          src={exhibition.cover_image_url}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#441004]/45 via-transparent to-transparent" />

        <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
          <Badge variant="cyan">{exhibition.category}</Badge>
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-2xl font-semibold leading-snug text-[#441004] transition-colors group-hover:text-[#79380B]">
              {exhibition.title}
            </h3>
            <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center border border-[#79380B]/20 text-[#79380B] transition-colors group-hover:bg-[#79380B] group-hover:text-[#FBF5D2]">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="line-clamp-3 text-sm leading-relaxed text-[#441004]/65">
            {getFirstSentence(exhibition.description)}
          </p>
          {themeOverlapNote && (
            <p className="border-l-2 border-[#AD6D15] pl-3 text-xs leading-5 text-[#441004]/65">
              Thématique voisine : {themeOverlapNote}
            </p>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#79380B]/15 pt-4 text-xs text-[#441004]/60">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#AD6D15]" />
            {formatDateFr(exhibition.created_at)}
          </span>
          <div className="flex items-center gap-3 text-[11px] text-[#441004]/75">
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5 text-[#79380B]" />
              {exhibition.artifact_count} œuvre{exhibition.artifact_count > 1 ? "s" : ""}
            </span>
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-[#79380B]" />
              {exhibition.document_count} doc{exhibition.document_count > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
