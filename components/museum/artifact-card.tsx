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
      className="group glass-panel glass-panel-hover flex flex-col overflow-hidden rounded-2xl"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-white/10 bg-slate-950">
        <img
          src={artifact.image_url}
          alt={artifact.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#030712] via-transparent to-transparent opacity-85" />
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <Badge variant="violet">{artifact.category}</Badge>
          {typeof artifact.metadata?.indice_conservation === "string" && (
            <span className="rounded-md border border-white/15 bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] text-cyan-300">
              {artifact.metadata.indice_conservation}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          {exhibitionTitle && (
            <p className="text-[11px] font-medium tracking-wider text-cyan-300/80 uppercase">
              {exhibitionTitle}
            </p>
          )}
          <h3 className="font-display text-lg font-semibold leading-snug text-white transition-colors group-hover:text-cyan-200">
            {artifact.title}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-slate-400">
            {artifact.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-3.5 text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-blue-400" />
            {artifact.historical_period}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-cyan-300 transition-transform group-hover:translate-x-0.5">
            Observer
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
