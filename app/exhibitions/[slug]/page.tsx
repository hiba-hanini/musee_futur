import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  FileText,
  Layers,
  Tag,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { ArtifactCard } from "@/components/museum/artifact-card";
import { DocumentList } from "@/components/museum/document-list";
import { Reveal } from "@/components/motion/reveal";
import { formatDateFr } from "@/lib/utils";
import { getPublishedExhibitionBySlug } from "@/lib/services/exhibitions";

export const dynamic = "force-dynamic";

interface ExhibitionDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ExhibitionDetailPageProps) {
  const { slug } = await params;
  const exhibition = await getPublishedExhibitionBySlug(slug);
  if (!exhibition) {
    return { title: "Exposition introuvable" };
  }
  return {
    title: exhibition.title,
    description: exhibition.description.slice(0, 160),
  };
}

export default async function ExhibitionDetailPage({
  params,
}: ExhibitionDetailPageProps) {
  const { slug } = await params;
  const exhibition = await getPublishedExhibitionBySlug(slug);

  if (!exhibition) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />

      <main className="flex-1">
        {/* Hero couverture exposition (Noir Louvre) */}
        <section className="relative border-b border-[#222222] bg-black py-12 text-white sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/exhibitions"
              className="font-louvre-label inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.12em] text-[#C6C6C6] uppercase transition-colors hover:text-[#1BA39C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Retour aux expositions
            </Link>

            <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="space-y-6 lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge variant="cyan">{exhibition.category}</Badge>
                  <Badge variant="emerald">Publiée</Badge>
                </div>

                <h1 className="font-display text-4xl font-normal tracking-tight text-white sm:text-5xl">
                  {exhibition.title}
                </h1>

                <p className="text-base leading-relaxed text-[#C6C6C6]">
                  {exhibition.description}
                </p>

                <div className="grid grid-cols-2 gap-4 border border-[#262626] bg-[#111111] p-5 sm:grid-cols-3">
                  <div>
                    <p className="font-louvre-label flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#9E9E9E] uppercase">
                      <Calendar className="h-3.5 w-3.5 text-[#1BA39C]" />
                      Création
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-white">
                      {formatDateFr(exhibition.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="font-louvre-label flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#9E9E9E] uppercase">
                      <Layers className="h-3.5 w-3.5 text-[#FFDB7D]" />
                      Œuvres
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-white">
                      {exhibition.artifacts.length} pièce
                      {exhibition.artifacts.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div>
                    <p className="font-louvre-label flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-[#9E9E9E] uppercase">
                      <FileText className="h-3.5 w-3.5 text-[#1BA39C]" />
                      Documents
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-white">
                      {exhibition.documents.length} fichier
                      {exhibition.documents.length > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#9E9E9E]">
                  <Tag className="h-3.5 w-3.5 text-[#FFDB7D]" />
                  <span>
                    Identifiant curatorial :{" "}
                    <code className="font-mono text-[#E5E5E5]">
                      {exhibition.slug}
                    </code>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden border border-[#333333] bg-[#111111] p-2">
                  <img
                    src={exhibition.cover_image_url}
                    alt={exhibition.title}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Liste des œuvres associées */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="font-louvre-label text-[11px] font-semibold tracking-[0.2em] text-[#007A7C] uppercase">
                Parcours de visite
              </p>
              <h2 className="font-display mt-1 text-3xl font-normal text-black sm:text-4xl">
                Œuvres exposées
              </h2>
            </div>
            <p className="text-xs text-[#5A5A5A]">
              Cliquez sur une œuvre pour consulter son cartel complet.
            </p>
          </div>

          {exhibition.artifacts.length > 0 ? (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {exhibition.artifacts.map((artifact, index) => (
                <Reveal key={artifact.id} delayMs={index * 70}>
                  <ArtifactCard artifact={artifact} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-8 border border-[#E5E5E5] bg-[#F6F6F6] p-10 text-center text-sm text-[#5A5A5A]">
              Aucune œuvre n&apos;est encore associée à cette exposition.
            </div>
          )}
        </section>

        {/* Documents associés */}
        {exhibition.documents.length > 0 && (
          <section className="border-t border-[#E5E5E5] bg-[#F6F6F6] py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <DocumentList documents={exhibition.documents} />
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
