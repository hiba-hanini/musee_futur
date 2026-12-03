import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main-content" className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-400/10 text-cyan-300">
          <Compass className="h-7 w-7" />
        </div>
        <h1 className="font-display mt-6 text-3xl font-bold text-white sm:text-4xl">
          Archive ou galerie introuvable
        </h1>
        <p className="mt-3 text-sm text-slate-400">
          La ressource demandée n&apos;existe pas ou n&apos;est pas encore
          publiée dans le catalogue du Musée du Futur.
        </p>
        <div className="mt-8 flex gap-4">
          <Link
            href="/"
            className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
          >
            Accueil
          </Link>
          <Link
            href="/exhibitions"
            className="rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-2.5 text-sm font-semibold text-slate-950"
          >
            Explorer les expositions
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
