import Link from "next/link";
import { Compass, Database, FileText, Layers } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-[#02050f]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-400/10">
                <Compass className="h-4.5 w-4.5 text-cyan-300" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold tracking-wider text-white uppercase">
                  Musée du Futur
                </p>
                <p className="text-[11px] text-cyan-300/75">
                  Explorez le passé. Imaginez le futur.
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              Institution numérique dédiée aux récits prospectifs, aux œuvres
              spéculatives et à l&apos;archivage documentaire structuré pour
              l&apos;intelligence artificielle.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-slate-200 uppercase">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link href="/" className="transition-colors hover:text-cyan-300">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions"
                  className="transition-colors hover:text-cyan-300"
                >
                  Toutes les expositions
                </Link>
              </li>
              <li>
                <Link
                  href="/#collections"
                  className="transition-colors hover:text-cyan-300"
                >
                  Collections sélectionnées
                </Link>
              </li>
              <li>
                <Link
                  href="/#vision"
                  className="transition-colors hover:text-cyan-300"
                >
                  Notre vision et architecture RAG
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="transition-colors hover:text-violet-300"
                >
                  Console administrateur
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-slate-200 uppercase">
              Galeries permanentes
            </h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link
                  href="/exhibitions/revolution-numerique-mobile"
                  className="transition-colors hover:text-cyan-300"
                >
                  La révolution numérique et mobile (2006–2020)
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/origines-intelligence-artificielle"
                  className="transition-colors hover:text-cyan-300"
                >
                  Les origines de l&apos;intelligence artificielle
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/exploration-spatiale-du-futur"
                  className="transition-colors hover:text-cyan-300"
                >
                  L&apos;exploration spatiale du futur
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/civilisations-de-demain"
                  className="transition-colors hover:text-cyan-300"
                >
                  Les civilisations de demain
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/humanite-technologies-immersives"
                  className="transition-colors hover:text-cyan-300"
                >
                  L&apos;humanité à l&apos;ère des technologies immersives
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/monde-de-demain-2046"
                  className="transition-colors hover:text-cyan-300"
                >
                  Le monde de demain : horizon 2046
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-slate-200 uppercase">
              Socle technique prêt pour le RAG
            </h3>
            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-cyan-400" />
                <span>PostgreSQL + Supabase + pgvector</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-blue-400" />
                <span>Corpus PDF / TXT dans Storage</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="h-3.5 w-3.5 text-violet-400" />
                <span>Table des extraits indexés</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/8 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Musée du Futur — Prototype Next.js
            &amp; Supabase.
          </p>
          <p>
            Les collections et documents de démonstration relèvent de la fiction
            spéculative et ne constituent pas des faits historiques réels.
          </p>
        </div>
      </div>
    </footer>
  );
}
