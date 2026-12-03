import Link from "next/link";
import { ArrowUpRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Artifact } from "@/types/museum";

interface ArtifactCardProps {
  artifact: Artifact;
  exhibitionTitle?: string;
}

export function ArtifactCard({ artifact, exhibitionTitle }: ArtifactCardProps) {
  return (
    <Link
      href={`/artifacts/${artifact.id}`}
      className="group glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-none"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#E5E5E5] bg-[#1A1A1A]">
        <img
          src={artifact.image_url}
          alt={artifact.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
        <div className="absolute right-3.5 bottom-3 left-3.5 flex items-center justify-between gap-2">
          <Badge variant="violet">{artifact.category}</Badge>
          {typeof artifact.metadata?.indice_conservation === "string" && (
            <span className="font-louvre-label border border-[#333333] bg-black/85 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-[#FFDB7D]">
              {artifact.metadata.indice_conservation}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          {exhibitionTitle && (
            <p className="font-louvre-label text-[10px] font-semibold tracking-[0.14em] text-[#007A7C] uppercase">
              {exhibitionTitle}
            </p>
          )}
          <h3 className="font-display text-xl font-normal leading-snug text-black transition-colors group-hover:text-[#007A7C]">
            {artifact.title}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-[#5A5A5A]">
            {artifact.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#E5E5E5] pt-3.5 text-xs text-[#5A5A5A]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#007A7C]" />
            {artifact.historical_period}
          </span>
          <span className="font-louvre-label inline-flex items-center gap-1 text-[10px] font-semibold tracking-[0.12em] text-[#007A7C] uppercase transition-colors group-hover:text-black">
            Observer
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
