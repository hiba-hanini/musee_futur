import Link from "next/link";
import { Compass, Database, FileText, Layers } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto bg-[#441004] text-[#FBF5D2]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-[#EFBB55]/50">
                <Compass className="h-4.5 w-4.5 text-[#EFBB55]" />
              </div>
              <div>
                <p className="font-display text-xl font-semibold tracking-wide uppercase">
                  Musée du Futur
                </p>
                <p className="text-[11px] text-[#FEE39F]">
                  Explorez le passé. Imaginez le futur.
                </p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#FBF5D2]/65">
              Institution numérique dédiée aux récits prospectifs, aux œuvres
              spéculatives et à l&apos;archivage documentaire structuré pour
              l&apos;intelligence artificielle.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-[#FEE39F] uppercase">
              Navigation
            </h3>
            <ul className="space-y-2 text-sm text-[#FBF5D2]/65">
              <li>
                <Link href="/" className="transition-colors hover:text-[#EFBB55]">
                  Accueil
                </Link>
              </li>
              <li>
                <Link
                  href="/exhibitions"
                  className="transition-colors hover:text-[#EFBB55]"
                >
                  Toutes les expositions
                </Link>
              </li>
              <li>
                <Link
                  href="/#collections"
                  className="transition-colors hover:text-[#EFBB55]"
                >
                  Collections sélectionnées
                </Link>
              </li>
              <li>
                <Link
                  href="/#vision"
                  className="transition-colors hover:text-[#EFBB55]"
                >
                  Notre vision et architecture RAG
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="transition-colors hover:text-[#EFBB55]"
                >
                  Console administrateur
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-[#FEE39F] uppercase">
              Découvrir
            </h3>
            <ul className="space-y-2 text-sm text-[#FBF5D2]/65">
              <li><Link href="/exhibitions" className="hover:text-[#EFBB55]">Expositions</Link></li>
              <li><Link href="/timeline" className="hover:text-[#EFBB55]">Chronologie 2006—2046</Link></li>
              <li><Link href="/assistant" className="hover:text-[#EFBB55]">Assistant documentaire</Link></li>
              <li><Link href="/about" className="hover:text-[#EFBB55]">À propos du musée</Link></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold tracking-[0.2em] text-[#FEE39F] uppercase">
              Recherche documentaire
            </h3>
            <div className="space-y-2.5 text-xs text-[#FBF5D2]/65">
              <div className="flex items-center gap-2">
                <Database className="h-3.5 w-3.5 text-[#EFBB55]" />
                <span>PostgreSQL + Supabase + pgvector</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText className="h-3.5 w-3.5 text-[#EFBB55]" />
                <span>Corpus PDF / TXT dans Storage</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="h-3.5 w-3.5 text-[#EFBB55]" />
                <span>Table des extraits indexés</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#FBF5D2]/15 pt-6 text-xs text-[#FBF5D2]/50 sm:flex-row sm:items-center">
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
