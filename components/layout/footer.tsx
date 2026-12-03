import Link from "next/link";
import { Compass, Database, FileText, Layers } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#222222] bg-black text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-[#333333] bg-[#1A1A1A]">
                <Compass className="h-4.5 w-4.5 text-[#FFDB7D]" />
              </div>
              <div>
                <p className="font-display text-lg font-medium tracking-[0.1em] text-white uppercase">
                  Musée du Futur
                </p>
                <p className="font-louvre-label text-[10px] tracking-[0.14em] text-[#FFDB7D] uppercase">
                  Explorez le passé. Imaginez le futur.
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#C6C6C6]">
              Institution numérique dédiée aux récits prospectifs, aux œuvres
              spéculatives et à l&apos;archivage documentaire structuré pour
              l&apos;intelligence artificielle.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-louvre-label text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-[#C6C6C6]">
              <li>
                <Link href="/" className="transition-colors hover:text-[#1BA39C]">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions"
                  className="transition-colors hover:text-[#1BA39C]"
                >
                  Toutes les expositions
                </Link>
              </li>
              <li>
                <Link
                  href="/#collections"
                  className="transition-colors hover:text-[#1BA39C]"
                >
                  Collections sélectionnées
                </Link>
              </li>
              <li>
                <Link
                  href="/#vision"
                  className="transition-colors hover:text-[#1BA39C]"
                >
                  Notre vision &amp; architecture RAG
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="transition-colors hover:text-[#FFDB7D]"
                >
                  Console administrateur
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-louvre-label text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
              Galeries Permanentes
            </h3>
            <ul className="space-y-2 text-sm text-[#C6C6C6]">
              <li>
                <Link
                  href="/exhibitions/origines-intelligence-artificielle"
                  className="transition-colors hover:text-[#1BA39C]"
                >
                  Origines de l&apos;IA
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/exploration-spatiale-du-futur"
                  className="transition-colors hover:text-[#1BA39C]"
                >
                  Exploration spatiale du futur
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/civilisations-de-demain"
                  className="transition-colors hover:text-[#1BA39C]"
                >
                  Les civilisations de demain
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions/humanite-technologies-immersives"
                  className="transition-colors hover:text-[#1BA39C]"
                >
                  Technologies immersives
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-louvre-label text-[11px] font-semibold tracking-[0.2em] text-white uppercase">
              Socle Technique RAG-Ready
            </h3>
            <div className="space-y-2.5 text-xs text-[#C6C6C6]">
              <div className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-[#1BA39C]" />
                <span>PostgreSQL + Supabase + pgvector</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-[#1BA39C]" />
                <span>Corpus PDF / TXT dans Storage</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="h-3.5 w-3.5 text-[#FFDB7D]" />
                <span>Table document_chunks prête pour phase 2</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#222222] pt-6 text-xs text-[#9E9E9E] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} Musée du Futur — Proof of Concept
            Next.js &amp; Supabase.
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
