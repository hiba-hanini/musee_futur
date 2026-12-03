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
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero couverture exposition */}
        <section className="relative border-b border-white/10 py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Link
              href="/exhibitions"
              className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 transition-colors hover:text-cyan-300"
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

                <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-5xl">
                  {exhibition.title}
                </h1>

                <p className="text-base leading-relaxed text-slate-300">
                  {exhibition.description}
                </p>

                <div className="grid grid-cols-2 gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:grid-cols-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-400 uppercase">
                      <Calendar className="h-3.5 w-3.5 text-cyan-300" />
                      Création
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {formatDateFr(exhibition.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-400 uppercase">
                      <Layers className="h-3.5 w-3.5 text-violet-300" />
                      Œuvres
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {exhibition.artifacts.length} pièce
                      {exhibition.artifacts.length > 1 ? "s" : ""}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] text-slate-400 uppercase">
                      <FileText className="h-3.5 w-3.5 text-blue-300" />
                      Documents
                    </p>
                    <p className="mt-1 text-sm font-medium text-white">
                      {exhibition.documents.length} fichier
                      {exhibition.documents.length > 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Tag className="h-3.5 w-3.5 text-cyan-400" />
                  <span>
                    Identifiant curatorial :{" "}
                    <code className="font-mono text-slate-300">
                      {exhibition.slug}
                    </code>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="glass-panel overflow-hidden rounded-3xl p-2">
                  <img
                    src={exhibition.cover_image_url}
                    alt={exhibition.title}
                    className="aspect-[16/10] w-full rounded-2xl object-cover"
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
              <p className="text-xs font-semibold tracking-[0.2em] text-violet-300 uppercase">
                Parcours de visite
              </p>
              <h2 className="font-display mt-1 text-3xl font-bold text-white">
                Œuvres exposées
              </h2>
            </div>
            <p className="text-xs text-slate-400">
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
            <div className="glass-panel mt-8 rounded-2xl p-10 text-center text-sm text-slate-400">
              Aucune œuvre n&apos;est encore associée à cette exposition.
            </div>
          )}
        </section>

        {/* Documents associés */}
        {exhibition.documents.length > 0 && (
          <section className="border-t border-white/8 bg-[#050a18]/60 py-16">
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
