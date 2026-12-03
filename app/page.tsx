import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Cpu,
  Database,
  FileSearch,
  Layers,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SupabaseSetupBanner } from "@/components/layout/supabase-setup-banner";
import { Reveal } from "@/components/motion/reveal";
import { ExhibitionCard } from "@/components/museum/exhibition-card";
import { ArtifactCard } from "@/components/museum/artifact-card";
import { Badge } from "@/components/ui/badge";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getPublishedExhibitions } from "@/lib/services/exhibitions";
import { getPublishedArtifacts } from "@/lib/services/artifacts";
import { getMuseumStats } from "@/lib/services/documents";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const configured = isSupabaseConfigured();

  let exhibitions: Awaited<ReturnType<typeof getPublishedExhibitions>> = [];
  let artifacts: Awaited<ReturnType<typeof getPublishedArtifacts>> = [];
  let stats = {
    publishedExhibitions: 0,
    totalExhibitions: 0,
    totalArtifacts: 0,
    totalDocuments: 0,
  };
  let loadError: string | null = null;

  if (configured) {
    try {
      [exhibitions, artifacts, stats] = await Promise.all([
        getPublishedExhibitions(),
        getPublishedArtifacts(6),
        getMuseumStats(),
      ]);
    } catch (err) {
      loadError =
        err instanceof Error
          ? err.message
          : "Erreur inconnue lors du chargement des données Supabase.";
    }
  }

  const featuredExhibitions = exhibitions.slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden border-b border-white/8 pt-14 pb-20 sm:pt-20 sm:pb-28">
          <div className="museum-grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-violet-600/20 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="space-y-7 lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                <span>Institution Culturelle Numérique &amp; Corpus IA</span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.06]">
                Explorez le passé.{" "}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-violet-400 bg-clip-text text-transparent">
                  Imaginez le futur.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Bienvenue au <strong className="text-white">Musée du Futur</strong>,
                un espace curatorial immersif où convergent archives scientifiques,
                œuvres spéculatives et dossiers documentaires conçus pour dialoguer
                avec les futures intelligences artificielles.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/exhibitions"
                  className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 px-6 text-sm font-semibold text-slate-950 shadow-[0_0_28px_-4px_rgba(34,211,238,0.65)] transition-all hover:brightness-110"
                >
                  Explorer les expositions
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#vision"
                  className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 text-sm font-medium text-slate-100 backdrop-blur-md transition-colors hover:border-cyan-400/40 hover:bg-white/[0.08]"
                >
                  Notre vision
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
                <div>
                  <p className="font-display text-2xl font-bold text-white sm:text-3xl">
                    {stats.publishedExhibitions}
                  </p>
                  <p className="text-xs text-slate-400">Expositions actives</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-cyan-300 sm:text-3xl">
                    {stats.totalArtifacts}
                  </p>
                  <p className="text-xs text-slate-400">Œuvres conservées</p>
                </div>
                <div>
                  <p className="font-display text-2xl font-bold text-violet-300 sm:text-3xl">
                    {stats.totalDocuments}
                  </p>
                  <p className="text-xs text-slate-400">Archives PDF / TXT</p>
                </div>
              </div>
            </div>

            <div className="relative lg:col-span-6">
              <div className="animate-float-slow glass-panel relative overflow-hidden rounded-3xl p-2 shadow-[0_25px_70px_-20px_rgba(34,211,238,0.3)]">
                <img
                  src="/images/hero-museum.svg"
                  alt="Atrium numérique du Musée du Futur"
                  className="aspect-[16/10] w-full rounded-2xl object-cover"
                />
                <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/15" />
                <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-slate-950/80 px-4 py-3 backdrop-blur-md">
                  <div>
                    <p className="font-mono text-[10px] tracking-widest text-cyan-300 uppercase">
                      Atrium Central • Niveau 01
                    </p>
                    <p className="font-display text-sm font-medium text-white">
                      Galeries numériques &amp; corpus scientifique indexable
                    </p>
                  </div>
                  <Badge variant="violet">pgvector ready</Badge>
                </div>
              </div>
            </div>
          </div>
        </section>

        {!configured && (
          <div className="px-4 sm:px-6 lg:px-8">
            <SupabaseSetupBanner />
          </div>
        )}

        {loadError && (
          <div className="mx-auto my-8 max-w-5xl rounded-2xl border border-rose-500/40 bg-rose-500/10 p-6 text-sm text-rose-200">
            <p className="font-semibold">
              Impossible de joindre la base de données Supabase :
            </p>
            <p className="mt-1 font-mono text-xs">{loadError}</p>
          </div>
        )}

        {/* Présentation du musée */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-4 lg:col-span-5">
                <p className="text-xs font-semibold tracking-[0.22em] text-cyan-300 uppercase">
                  Présentation du musée
                </p>
                <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                  Un conservatoire vivant entre mémoire technique et anticipation.
                </h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                <div className="glass-panel rounded-2xl p-6">
                  <Compass className="h-6 w-6 text-cyan-300" />
                  <h3 className="font-display mt-4 text-lg font-semibold text-white">
                    Scénographie éditoriale
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Chaque galerie rassemble des œuvres spéculatives fictives,
                    contextualisées par leur période prospective, leurs matériaux et
                    leur fiche de conservation.
                  </p>
                </div>
                <div className="glass-panel rounded-2xl p-6">
                  <Database className="h-6 w-6 text-violet-300" />
                  <h3 className="font-display mt-4 text-lg font-semibold text-white">
                    Fondation documentaire IA
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Chaque exposition et œuvre peut accueillir des dossiers PDF et
                    TXT stockés dans Supabase Storage et structurés pour une future
                    recherche sémantique RAG.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Sélection des expositions */}
        <section className="border-y border-white/8 bg-[#050a18]/70 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold tracking-[0.22em] text-cyan-300 uppercase">
                    Programmation actuelle
                  </p>
                  <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
                    Sélection des expositions
                  </h2>
                </div>
                <Link
                  href="/exhibitions"
                  className="inline-flex items-center gap-2 text-sm font-medium text-cyan-300 transition-colors hover:text-cyan-200"
                >
                  Voir tout le catalogue
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </Reveal>

            {featuredExhibitions.length > 0 ? (
              <div className="mt-10 grid gap-6 md:grid-cols-2">
                {featuredExhibitions.map((expo, index) => (
                  <Reveal key={expo.id} delayMs={index * 80}>
                    <ExhibitionCard exhibition={expo} />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="glass-panel mt-10 rounded-2xl p-10 text-center text-sm text-slate-400">
                Aucune exposition publiée n&apos;est encore disponible dans
                Supabase. Publiez une exposition depuis l&apos;espace{" "}
                <Link href="/admin" className="text-cyan-300 underline">
                  /admin
                </Link>{" "}
                ou exécutez <code>supabase/seed.sql</code>.
              </div>
            )}
          </div>
        </section>

        {/* Section Collections */}
        <section
          id="collections"
          className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8"
        >
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold tracking-[0.22em] text-violet-300 uppercase">
                  Artefacts &amp; pièces phares
                </p>
                <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
                  Aperçu des collections
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-slate-400">
                  Note : les œuvres présentées sont des créations fictives
                  spéculatives élaborées pour nourrir la visite et le futur corpus
                  documentaire.
                </p>
              </div>
              <Link
                href="/exhibitions"
                className="inline-flex items-center gap-2 text-sm font-medium text-violet-300 transition-colors hover:text-violet-200"
              >
                Explorer par galerie
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          {artifacts.length > 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {artifacts.map((artifact, index) => (
                <Reveal key={artifact.id} delayMs={index * 70}>
                  <ArtifactCard
                    artifact={artifact}
                    exhibitionTitle={artifact.exhibition?.title}
                  />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="glass-panel mt-10 rounded-2xl p-10 text-center text-sm text-slate-400">
              Aucune œuvre trouvée pour les expositions publiées.
            </div>
          )}
        </section>

        {/* Section Notre vision */}
        <section
          id="vision"
          className="border-t border-white/8 bg-gradient-to-b from-[#040917] to-[#030712] py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="glass-panel relative overflow-hidden rounded-3xl p-8 sm:p-12">
                <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-violet-500/15 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-3xl" />

                <div className="relative grid gap-10 lg:grid-cols-12 lg:items-center">
                  <div className="space-y-5 lg:col-span-6">
                    <Badge variant="violet">Notre vision</Badge>
                    <h2 className="font-display text-3xl font-bold text-white sm:text-4xl">
                      Préparer la médiation culturelle augmentée par le savoir
                      documentaire.
                    </h2>
                    <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
                      Un musée du futur ne se contente pas d&apos;exposer des
                      images : il structure ses textes scientifiques, notices
                      techniques et manifestes afin qu&apos;un futur assistant IA
                      (architecture RAG) puisse répondre avec précision en citant
                      les sources officielles de chaque exposition.
                    </p>
                    <div className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/25 bg-cyan-400/10 px-4 py-2.5 text-xs text-cyan-200">
                      <Cpu className="h-4 w-4 shrink-0" />
                      <span>
                        État du POC : base documentaire, Storage &amp; schéma
                        pgvector opérationnels. Moteur RAG prévu en version 2.
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:col-span-6">
                    {[
                      {
                        icon: Layers,
                        step: "Phase 1 • Opérationnelle",
                        title: "Gestion muséale & Storage",
                        desc: "CRUD complet expositions, œuvres et dépôt PDF/TXT lié aux galeries dans Supabase.",
                      },
                      {
                        icon: FileSearch,
                        step: "Phase 2 • Prochaine version",
                        title: "Extraction & Chunking",
                        desc: "Découpage automatique du texte extrait vers la table PostgreSQL document_chunks.",
                      },
                      {
                        icon: Database,
                        step: "Phase 2 • Prochaine version",
                        title: "Indexation pgvector",
                        desc: "Calcul d'embeddings vectoriels (1536 dims) et recherche cosinus HNSW.",
                      },
                      {
                        icon: Sparkles,
                        step: "Phase 2 • Prochaine version",
                        title: "Médiateur IA RAG",
                        desc: "Récupération contextuelle sourcée pour interroger chaque œuvre et dossier.",
                      },
                    ].map((card) => (
                      <div
                        key={card.title}
                        className="rounded-2xl border border-white/10 bg-slate-950/60 p-5"
                      >
                        <card.icon className="h-5 w-5 text-cyan-300" />
                        <p className="mt-3 font-mono text-[10px] tracking-wider text-violet-300 uppercase">
                          {card.step}
                        </p>
                        <h3 className="font-display mt-1 text-base font-semibold text-white">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                          {card.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
