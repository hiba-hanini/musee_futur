import Link from "next/link";
import { Compass } from "lucide-react";
import { AnomalieHorloge } from "@/components/enquete/Anomalies";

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
              Un voyage de 2006 à 2046 à travers les réussites humaines, les
              découvertes et les histoires qui nous rapprochent.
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
                  href="/about"
                  className="transition-colors hover:text-[#EFBB55]"
                >
                  Notre démarche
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
              À vivre
            </h3>
            <ul className="space-y-2 text-sm text-[#FBF5D2]/65">
              <li>
                <Link href="/guided" className="hover:text-[#EFBB55]">
                  Visite guidée depuis 2046
                </Link>
              </li>
              <li>
                <Link href="/#casse-musee" className="hover:text-[#EFBB55]">
                  Le jeu Casse-Musée
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#EFBB55]">
                  Équipe et sources
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#FBF5D2]/15 pt-6 text-xs text-[#FBF5D2]/50 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <AnomalieHorloge size={64} className="shrink-0" />
            <p>
              © {new Date().getFullYear()} Musée du Futur — Une visite entre passé
              et futur.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
