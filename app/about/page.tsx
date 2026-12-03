import Link from "next/link";
import { ArrowRight, Compass, Database, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { AmbientField } from "@/components/game/ambient-field";

export const metadata = {
  title: "À propos",
  description: "Découvrez le concept du Musée 2006–2046.",
};

export default function AboutPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#02050f]">
      <AmbientField />
      <Navbar />
      <main id="main-content" className="relative z-10 mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-7 sm:p-10">
          <p className="font-mono text-[10px] tracking-[0.24em] text-cyan-300 uppercase">
            À propos du musée
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-bold text-white sm:text-6xl">
            Explorer hier pour rendre le futur lisible.
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-slate-300">
            MUSÉE 2006–2046 est une interface expérimentale qui relie faits
            documentés et visions spéculatives. Le parcours guidé traverse une
            chronologie, tandis que le monde libre invite à découvrir des
            galeries, des œuvres et des archives.
          </p>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.05] p-5">
              <Compass className="h-5 w-5 text-cyan-300" />
              <h2 className="font-display mt-4 font-semibold text-white">Deux voyages</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Une chronologie cinématique et une carte d&apos;exploration
                jouable.
              </p>
            </div>
            <div className="rounded-2xl border border-violet-400/20 bg-violet-400/[0.05] p-5">
              <Database className="h-5 w-5 text-violet-300" />
              <h2 className="font-display mt-4 font-semibold text-white">Contenu vivant</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Expositions, œuvres, jalons et documents sont chargés depuis
                Supabase.
              </p>
            </div>
            <div className="rounded-2xl border border-blue-400/20 bg-blue-400/[0.05] p-5">
              <ShieldCheck className="h-5 w-5 text-blue-300" />
              <h2 className="font-display mt-4 font-semibold text-white">Histoire lisible</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                Les périodes historiques sont distinguées des scénarios futurs
                clairement fictifs.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/guided"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-300 px-5 py-3 text-xs font-bold text-slate-950"
            >
              Voyage guidé
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-xl border border-violet-400/40 bg-violet-500/10 px-5 py-3 text-xs font-bold text-violet-100"
            >
              Exploration libre
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
