import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Compass,
  Info,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { DocumentList } from "@/components/museum/document-list";
import { formatDateFr } from "@/lib/utils";
import {
  getRealityBadgeVariant,
  getRealityDetail,
  getRealityLabel,
} from "@/lib/museum/reality";
import { getPublishedArtifactById } from "@/lib/services/artifacts";

export const dynamic = "force-dynamic";

interface ArtifactDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatMetadataValue(value: unknown): string {
  if (Array.isArray(value)) {
    return value.map(String).join(" • ");
  }
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value);
  }
  return String(value ?? "");
}

function formatMetadataKey(key: string): string {
  return key.replace(/_/g, " ");
}

export async function generateMetadata({ params }: ArtifactDetailPageProps) {
  const { id } = await params;
  const artifact = await getPublishedArtifactById(id);
  if (!artifact) {
    return { title: "Œuvre introuvable" };
  }
  return {
    title: artifact.title,
    description: artifact.description.slice(0, 160),
  };
}

export default async function ArtifactDetailPage({
  params,
}: ArtifactDetailPageProps) {
  const { id } = await params;
  const artifact = await getPublishedArtifactById(id);

  if (!artifact) {
    notFound();
  }

  const metadataEntries = Object.entries(artifact.metadata ?? {}).filter(
    ([, val]) => val !== null && val !== undefined && val !== ""
  );
  const realityStatus = artifact.metadata?.status ?? artifact.metadata?.statut_corpus;
  const realityLabel = getRealityLabel(realityStatus);
  const realityDetail = getRealityDetail(realityStatus);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="flex-1 bg-[#FBF5D2]">
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 text-xs text-[#79380B]/70">
            <Link
              href={`/exhibitions/${artifact.exhibition.slug}`}
              className="inline-flex items-center gap-1.5 font-semibold text-[#79380B] transition-colors hover:text-[#AD6D15]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {artifact.exhibition.title}
            </Link>
            <span>/</span>
            <span className="text-[#441004]">{artifact.title}</span>
          </div>

          <div className="mt-8 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="glass-panel sticky top-24 overflow-hidden rounded-3xl p-2">
                <Image
                  src={artifact.image_url}
                  alt=""
                  width={1200}
                  height={900}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
                <div className="flex items-center justify-between px-4 py-3 text-xs text-[#79380B]/70">
                  <span className="font-mono">
                    ID #{artifact.id.slice(0, 8)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#79380B]">
                    <Sparkles className="h-3.5 w-3.5 text-[#AD6D15]" />
                    Archive spéculative du Musée
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-8 lg:col-span-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="violet" className="border-[#79380B]/30 bg-[#FEE39F]/55 text-[#79380B]">
                    {artifact.category}
                  </Badge>
                  <Badge variant="cyan" className="border-[#AD6D15]/35 bg-white/70 text-[#79380B]">
                    {artifact.historical_period}
                  </Badge>
                  <Badge variant={getRealityBadgeVariant(realityLabel)} className="border-[#AD6D15]/35 bg-[#FEE39F]/55 text-[#79380B]">
                    {realityLabel}
                  </Badge>
                  {realityDetail && (
                    <span className="text-xs text-[#79380B]">{realityDetail}</span>
                  )}
                </div>

                <h1 className="font-display text-3xl font-bold text-[#441004] sm:text-4xl lg:text-5xl">
                  {artifact.title}
                </h1>

                <p className="text-base leading-relaxed text-[#441004]/75">
                  {artifact.description}
                </p>
              </div>

              {/* Cartel principal */}
              <div className="glass-panel rounded-2xl p-6">
                <h2 className="font-display flex items-center gap-2 text-base font-semibold text-[#441004]">
                  <Info className="h-4 w-4 text-[#AD6D15]" />
                  Cartel d&apos;identification
                </h2>

                <dl className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#79380B]/15 bg-[#FBF5D2]/75 p-3.5">
                    <dt className="flex items-center gap-1.5 text-[11px] text-[#79380B]/70 uppercase">
                      <Compass className="h-3.5 w-3.5 text-[#AD6D15]" />
                      Exposition associée
                    </dt>
                    <dd className="mt-1 text-sm font-medium">
                      <Link
                        href={`/exhibitions/${artifact.exhibition.slug}`}
                        className="text-[#79380B] underline decoration-[#AD6D15]/50 underline-offset-4 hover:text-[#AD6D15]"
                      >
                        {artifact.exhibition.title}
                      </Link>
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#79380B]/15 bg-[#FBF5D2]/75 p-3.5">
                    <dt className="flex items-center gap-1.5 text-[11px] text-[#79380B]/70 uppercase">
                      <Clock className="h-3.5 w-3.5 text-[#AD6D15]" />
                      Période / Horizon
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#441004]">
                      {artifact.historical_period}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#79380B]/15 bg-[#FBF5D2]/75 p-3.5">
                    <dt className="text-[11px] text-[#79380B]/70 uppercase">
                      Catégorie
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#441004]">
                      {artifact.category}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#79380B]/15 bg-[#FBF5D2]/75 p-3.5">
                    <dt className="flex items-center gap-1.5 text-[11px] text-[#79380B]/70 uppercase">
                      <Calendar className="h-3.5 w-3.5 text-[#AD6D15]" />
                      Enregistrement
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#441004]">
                      {formatDateFr(artifact.created_at)}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Informations complémentaires (JSONB) */}
              {metadataEntries.length > 0 && (
                <div className="glass-panel rounded-2xl p-6">
                  <h2 className="font-display text-base font-semibold text-[#441004]">
                    Informations complémentaires
                  </h2>
                  <dl className="mt-4 divide-y divide-[#79380B]/15">
                    {metadataEntries.map(([key, value]) => (
                      <div
                        key={key}
                        className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center sm:gap-4"
                      >
                        <dt className="font-mono text-xs text-[#79380B]/70 capitalize">
                          {formatMetadataKey(key)}
                        </dt>
                        <dd className="text-sm font-medium text-[#441004] sm:text-right">
                          {formatMetadataValue(value)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </section>

        {artifact.documents.length > 0 && (
          <section className="border-t border-[#79380B]/15 bg-[#FEE39F]/30 py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <DocumentList
                documents={artifact.documents}
                title="Documents liés à cette œuvre"
              />
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
