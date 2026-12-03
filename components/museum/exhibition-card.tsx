import Link from "next/link";
import { ArrowUpRight, Calendar, FileText, Layers } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatDateFr } from "@/lib/utils";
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

  return (
    <Link
      href={`/exhibitions/${exhibition.slug}`}
      className="group glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-slate-950">
        <img
          src={exhibition.cover_image_url}
          alt={exhibition.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/20 to-transparent" />

        <div className="absolute top-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2">
          <Badge variant="cyan">{exhibition.category}</Badge>
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-xl font-semibold leading-snug text-white transition-colors group-hover:text-cyan-200">
              {exhibition.title}
            </h3>
            <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition-all group-hover:border-cyan-400/50 group-hover:bg-cyan-400/15 group-hover:text-cyan-200">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
          <p className="line-clamp-3 text-sm leading-relaxed text-slate-400">
            {exhibition.description}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-cyan-400/80" />
            {formatDateFr(exhibition.created_at)}
          </span>
          <div className="flex items-center gap-3 font-mono text-[11px] text-slate-300">
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3.5 w-3.5 text-violet-400" />
              {exhibition.artifact_count} œuvre{exhibition.artifact_count > 1 ? "s" : ""}
            </span>
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-blue-400" />
              {exhibition.document_count} doc{exhibition.document_count > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
