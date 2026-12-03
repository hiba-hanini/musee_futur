import Link from "next/link";
import { ArrowRight, Compass, Database, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientField } from "@/components/game/ambient-field";

export const metadata = {
  title: "À propos",
  description: "Découvrez le concept du Musée 2006–2046.",
};

export default function AboutPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white">
      <AmbientField />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-4 py-16 sm:px-6 lg:px-8">
        <div className="border border-[#E5E5E5] bg-[#F6F6F6] p-8 sm:p-12">
          <p className="font-louvre-label text-[11px] font-semibold tracking-[0.22em] text-[#007A7C] uppercase">
            About the museum
          </p>
          <h1 className="font-display mt-3 max-w-3xl text-4xl font-normal text-black sm:text-6xl">
            Explorer hier pour rendre le futur lisible.
          </h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-[#333333]">
            MUSEUM 2006–2046 est une interface expérimentale qui relie faits
            documentés et visions spéculatives. Le parcours guidé traverse une
            chronologie, tandis que le monde libre invite à découvrir des
            galeries, des œuvres et des archives.
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <div className="border border-[#E5E5E5] bg-white p-6">
              <Compass className="h-5 w-5 text-[#007A7C]" />
              <h2 className="font-display mt-4 text-xl font-medium text-black">
                Deux voyages
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#5A5A5A]">
                Une chronologie cinématique et une carte d&apos;exploration
                jouable.
              </p>
            </div>
            <div className="border border-[#E5E5E5] bg-white p-6">
              <Database className="h-5 w-5 text-[#7A5610]" />
              <h2 className="font-display mt-4 text-xl font-medium text-black">
                Contenu vivant
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#5A5A5A]">
                Expositions, œuvres, jalons et documents sont chargés depuis
                Supabase.
              </p>
            </div>
            <div className="border border-[#E5E5E5] bg-white p-6">
              <ShieldCheck className="h-5 w-5 text-[#007A7C]" />
              <h2 className="font-display mt-4 text-xl font-medium text-black">
                Histoire lisible
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#5A5A5A]">
                Les périodes historiques sont distinguées des scénarios futurs
                clairement fictifs.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/guided"
              className="font-louvre-label inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#007A7C]"
            >
              Voyage guidé
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/explore"
              className="font-louvre-label inline-flex items-center gap-2 rounded-full bg-[#007A7C] px-6 py-3 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#005F61]"
            >
              Exploration libre
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
