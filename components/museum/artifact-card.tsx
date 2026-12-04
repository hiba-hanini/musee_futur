import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getFirstSentence } from "@/lib/utils";
import type { Artifact } from "@/types/museum";

interface ArtifactCardProps {
  artifact: Artifact;
  exhibitionTitle?: string;
}

export function ArtifactCard({ artifact, exhibitionTitle }: ArtifactCardProps) {
  const isWiiRemote = artifact.title.startsWith("Wii Remote");
  const isAlphaGo = artifact.title.startsWith("AlphaGo");
  const isAlexNet = artifact.title.startsWith("AlexNet");

  return (
    <Link
      href={`/artifacts/${artifact.id}`}
      className="group glass-panel glass-panel-hover flex flex-col overflow-hidden"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#79380B]/15 bg-[#FEE39F]">
        <Image
          src={artifact.image_url}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`h-full w-full transition-transform duration-500 group-hover:scale-105 ${
            isAlexNet
              ? "bg-[#FBF5D2] object-contain"
              : `object-cover ${
                  isWiiRemote
                    ? "contrast-[1.35]"
                    : isAlphaGo
                      ? "contrast-[1.1] saturate-[1.15]"
                      : ""
                }`
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#441004]/55 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <Badge
            variant="violet"
            className="border-[#FEE39F]/65 bg-[#441004]/85 text-[#FBF5D2]"
          >
            {artifact.category}
          </Badge>
          {typeof artifact.metadata?.indice_conservation === "string" && (
            <span className="border border-[#FBF5D2]/50 bg-[#441004]/85 px-2 py-0.5 text-[10px] text-[#FBF5D2]">
              {artifact.metadata.indice_conservation}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2.5">
          {exhibitionTitle && (
            <p className="text-[11px] font-bold tracking-wider text-[#AD6D15] uppercase">
              {exhibitionTitle}
            </p>
          )}
          <h3 className="font-display text-xl font-semibold leading-snug text-[#441004] transition-colors group-hover:text-[#79380B]">
            {artifact.title}
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-[#441004]/65">
            {getFirstSentence(artifact.description)}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-[#79380B]/15 pt-3.5 text-xs text-[#441004]/60">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[#AD6D15]" />
            {artifact.historical_period}
          </span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#79380B] transition-transform group-hover:translate-x-0.5">
            Observer
            <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
