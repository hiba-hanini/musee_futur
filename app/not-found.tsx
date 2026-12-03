import Link from "next/link";
import { Compass } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar />
      <main className="mx-auto flex max-w-3xl flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <div className="flex h-14 w-14 items-center justify-center border border-[#E5E5E5] bg-[#F6F6F6] text-[#007A7C]">
          <Compass className="h-7 w-7" />
        </div>
        <h1 className="font-display mt-6 text-4xl font-normal text-black sm:text-5xl">
          Archive ou galerie introuvable
        </h1>
        <p className="mt-3 text-sm text-[#5A5A5A]">
          La ressource demandée n&apos;existe pas ou n&apos;est pas encore
          publiée dans le catalogue du Musée du Futur.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="font-louvre-label rounded-full border border-black bg-white px-6 py-3 text-xs font-semibold tracking-[0.12em] text-black uppercase transition-colors hover:bg-black hover:text-white"
          >
            Accueil
          </Link>
          <Link
            href="/exhibitions"
            className="font-louvre-label rounded-full bg-[#007A7C] px-6 py-3 text-xs font-semibold tracking-[0.12em] text-white uppercase transition-colors hover:bg-[#005F61]"
          >
            Explorer les expositions
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
