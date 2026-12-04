import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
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
import { AnomalieCasque, AnomalieReflet } from "@/components/enquete/Anomalies";
import { formatDateFr } from "@/lib/utils";
import {
  getPublishedExhibitionBySlug,
  getPublishedExhibitions,
} from "@/lib/services/exhibitions";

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
  const canonicalSlug = exhibition.slug;
  if (slug !== canonicalSlug) {
    redirect(`/exhibitions/${canonicalSlug}`);
  }
  const isSalle2 =
    canonicalSlug === "salle-2-cap-sur-les-etoiles" ||
    exhibition.title.toLowerCase().includes("salle 2");

  const allExhibitions = await getPublishedExhibitions();
  const roomIndex = allExhibitions.findIndex((room) => room.id === exhibition.id);
  const previousRoom = roomIndex > 0 ? allExhibitions[roomIndex - 1] : null;
  const nextRoom =
    roomIndex >= 0 && roomIndex < allExhibitions.length - 1
      ? allExhibitions[roomIndex + 1]
      : null;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* Hero couverture exposition */}
        <section className="relative border-b border-[#79380B]/15 bg-[#FBF5D2] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <nav aria-label="Fil d’Ariane" className="text-xs">
              <ol className="flex flex-wrap items-center gap-2 text-[#79380B]">
                <li>
                  <Link href="/" className="hover:text-[#441004]">
                    Accueil
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/exhibitions" className="hover:text-[#441004]">
                    Expositions
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-semibold text-[#441004]">
                  {exhibition.title}
                </li>
              </ol>
            </nav>

            <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="space-y-6 lg:col-span-6">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Badge
                    variant="cyan"
                    className="border-[#79380B]/35 bg-[#79380B]/10 text-[#441004]"
                  >
                    {exhibition.category}
                  </Badge>
                  <Badge
                    variant="emerald"
                    className="border-emerald-800/30 bg-emerald-900/10 text-emerald-950"
                  >
                    Publiée
                  </Badge>
                </div>

                <h1 className="font-display text-4xl font-semibold tracking-tight text-[#441004] sm:text-6xl">
                  {exhibition.title}
                </h1>

                <p className="text-base leading-relaxed text-[#441004]/75">
                  {exhibition.description}
                </p>

                <div className="grid grid-cols-2 gap-4 border border-[#79380B]/20 bg-white/55 p-5 sm:grid-cols-3">
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] text-[#79380B] uppercase">
                      <Calendar className="h-3.5 w-3.5" />
                      Création
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#441004]">
                      {formatDateFr(exhibition.created_at)}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] text-[#79380B] uppercase">
                      <Layers className="h-3.5 w-3.5" />
                      Œuvres
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#441004]">
                      {exhibition.artifacts.length} {exhibition.artifacts.length === 1 ? "pièce" : "pièces"}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-[11px] text-[#79380B] uppercase">
                      <FileText className="h-3.5 w-3.5" />
                      Documents
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#441004]">
                      {exhibition.documents.length} {exhibition.documents.length === 1 ? "fichier" : "fichiers"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#441004]/60">
                  <Tag className="h-3.5 w-3.5 text-[#AD6D15]" />
                  <span>
                    Identifiant curatorial :{" "}
                    <code className="text-[#79380B]">
                      {exhibition.slug}
                    </code>
                  </span>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="glass-panel relative overflow-hidden p-2">
                  <Image
                    src={exhibition.cover_image_url}
                    alt=""
                    width={1200}
                    height={750}
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {isSalle2 && (
          <section className="border-b border-[#79380B]/15 bg-[#FBF5D2]/80 py-12 sm:py-14">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#AD6D15] uppercase">
                    Iconographie de la galerie
                  </p>
                  <h2 className="font-display mt-1 text-3xl font-semibold text-[#441004] sm:text-4xl">
                    Planches d&apos;archives — Cap sur les étoiles
                  </h2>
                </div>
                <p className="text-xs text-[#441004]/60">
                  Études visuelles tirées des missions orbitales et extravéhiculaires.
                </p>
              </div>

              <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                <figure className="border border-[#79380B]/20 bg-white/60 p-4 lg:col-span-7">
                  <AnomalieReflet />
                  <figcaption className="mt-3 text-xs text-[#441004]/65">
                    Lancement orbital au crépuscule — étude d&apos;archive au bord du lac.
                  </figcaption>
                </figure>

                <figure className="border border-[#79380B]/20 bg-white/60 p-4 lg:col-span-5">
                  <AnomalieCasque className="mx-auto max-w-[300px]" />
                  <figcaption className="mt-3 text-center text-xs text-[#441004]/65">
                    Combinaison extravéhiculaire — étude optique de la visière.
                  </figcaption>
                </figure>
              </div>
            </div>
          </section>
        )}

        {/* Liste des œuvres associées */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#AD6D15] uppercase">
                Parcours de visite
              </p>
              <h2 className="font-display mt-1 text-4xl font-semibold text-[#441004]">
                Œuvres exposées
              </h2>
            </div>
            <p className="text-xs text-[#441004]/60">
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
            <div className="mt-8 border border-dashed border-[#79380B]/25 bg-white/45 p-10 text-center">
              <p className="font-display text-xl text-[#441004]">Galerie en préparation</p>
              <p className="mt-2 text-sm text-[#441004]/60">
                Aucune œuvre n&apos;est actuellement associée à cette exposition.
              </p>
            </div>
          )}
        </section>

        {/* Documents associés */}
        {exhibition.documents.length > 0 && (
          <section className="border-t border-[#79380B]/15 bg-[#FEE39F]/30 py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <DocumentList documents={exhibition.documents} />
            </div>
          </section>
        )}

        {(previousRoom || nextRoom) && (
          <nav
            aria-label="Navigation entre les salles"
            className="mx-auto grid max-w-7xl gap-3 px-4 pb-14 sm:grid-cols-2 sm:px-6 lg:px-8"
          >
            {previousRoom ? (
              <Link
                href={`/exhibitions/${previousRoom.slug}`}
                rel="prev"
                className="flex items-center gap-3 border border-[#79380B]/20 bg-white/55 p-4 text-[#441004] transition hover:border-[#AD6D15]/60 hover:bg-[#FEE39F]/45"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#AD6D15]" />
                <span>
                  <span className="block text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                    Salle précédente
                  </span>
                  <span className="mt-1 block font-display text-lg font-semibold">
                    {previousRoom.title}
                  </span>
                </span>
              </Link>
            ) : (
              <span aria-hidden="true" />
            )}
            {nextRoom && (
              <Link
                href={`/exhibitions/${nextRoom.slug}`}
                rel="next"
                className="flex items-center justify-between gap-3 border border-[#79380B]/20 bg-white/55 p-4 text-right text-[#441004] transition hover:border-[#AD6D15]/60 hover:bg-[#FEE39F]/45"
              >
                <span className="ml-auto">
                  <span className="block text-[10px] font-bold tracking-wider text-[#79380B] uppercase">
                    Salle suivante
                  </span>
                  <span className="mt-1 block font-display text-lg font-semibold">
                    {nextRoom.title}
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#AD6D15]" />
              </Link>
            )}
          </nav>
        )}
      </main>

      <Footer />
    </div>
  );
}
