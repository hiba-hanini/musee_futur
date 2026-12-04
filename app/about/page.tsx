import Link from "next/link";
import { ArrowRight, Compass, Library, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata = {
  title: "À propos",
  description: "Vision, parcours et sources documentaires du Musée du Futur.",
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FBF5D2]">
      <Navbar />
      <main id="main-content" className="flex-1">
        <section className="border-b border-[#79380B]/15 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1440px]">
            <p className="text-[10px] font-bold tracking-[0.24em] text-[#AD6D15] uppercase">
              À propos du musée
            </p>
            <h1 className="font-display mt-4 max-w-4xl text-5xl leading-[0.95] font-medium text-[#441004] sm:text-7xl">
              Lire quarante ans de transformations pour imaginer demain.
            </h1>
            <p className="mt-7 max-w-3xl text-lg leading-8 text-[#441004]/70">
              Le Musée du Futur rassemble expositions, œuvres, jalons
              chronologiques et sources autour de l’évolution des technologies
              de 2006 à 2046.
            </p>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-3">
            {[
              {
                icon: Compass,
                title: "Une lecture du présent",
                text: "Le musée met en perspective les ruptures du Web, du mobile, du cloud, du big data, de l’intelligence artificielle et du quantique.",
              },
              {
                icon: Sparkles,
                title: "Des projections clairement identifiées",
                text: "Les faits documentés sont distingués des scénarios prospectifs afin de ne jamais présenter une vision futuriste comme un événement historique.",
              },
              {
                icon: Library,
                title: "Un corpus consultable",
                text: "L’assistant documentaire recherche dans les archives du musée et expose les références mobilisées pour ses réponses.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <article key={title} className="border-t border-[#79380B]/25 pt-6">
                <Icon className="h-6 w-6 text-[#79380B]" />
                <h2 className="font-display mt-5 text-3xl font-semibold text-[#441004]">
                  {title}
                </h2>
                <p className="mt-4 text-sm leading-7 text-[#441004]/65">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[#441004] px-5 py-16 text-[#FBF5D2] sm:px-8 lg:px-12">
          <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold tracking-[0.24em] text-[#EFBB55] uppercase">
                Parcours du visiteur
              </p>
              <h2 className="font-display mt-3 text-4xl sm:text-5xl">
                Deux manières d’explorer
              </h2>
            </div>
            <div className="space-y-5 text-sm leading-7 text-[#FBF5D2]/75">
              <p>
                Le voyage guidé traverse les grandes ères chronologiques. L’exploration
                libre permet quant à elle de consulter les galeries, les œuvres et les
                archives associées.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/guided" className="inline-flex items-center gap-2 bg-[#EFBB55] px-5 py-3 font-bold text-[#441004]">
                  Voyage guidé <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/explore" className="inline-flex items-center gap-2 border border-[#FBF5D2]/40 px-5 py-3 font-bold">
                  Exploration libre <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white/45 px-5 py-16 sm:px-8 lg:px-12">
          <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-2">
            <article className="border-t border-[#79380B]/25 pt-6">
              <h2 className="font-display text-3xl text-[#441004]">
                Équipe — à compléter
              </h2>
              <ul className="mt-4 space-y-2 text-sm leading-7 text-[#441004]/70">
                <li>Nom de l’équipe : à renseigner</li>
                <li>Membres et rôles : à renseigner</li>
                <li>Établissement ou formation : à renseigner</li>
                <li>Contact : à renseigner</li>
              </ul>
            </article>
            <article className="border-t border-[#79380B]/25 pt-6">
              <h2 className="font-display text-3xl text-[#441004]">
                Sources — références à compléter
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#441004]/70">
                Pour chaque référence, ajouter :
              </p>
              <ul className="mt-2 space-y-2 text-sm leading-7 text-[#441004]/70">
                <li>Titre et auteur ou organisme</li>
                <li>URL et date de consultation</li>
                <li>Licence et conditions de réutilisation</li>
                <li>Œuvre ou document du musée concerné</li>
              </ul>
            </article>
          </div>
        </section>

        <section className="px-5 py-16 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-[1440px] border-l-2 border-[#EFBB55] pl-6">
            <h2 className="font-display text-3xl text-[#441004]">
              Coulisses techniques
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[#441004]/65">
              Le site utilise Next.js, Supabase et PostgreSQL. pgvector sert à
              rapprocher les questions des documents du musée, et Supabase
              Storage héberge les fichiers.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
