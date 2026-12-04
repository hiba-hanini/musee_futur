import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientField } from "@/components/game/ambient-field";
import { InfoIntoxStudio } from "@/components/info-intox/info-intox-studio";
import { getPublishedExhibitions } from "@/lib/services/exhibitions";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Info ou Intox ?",
  description:
    "Module mathématique et IA d'estimation de fiabilité et de vérification d'innovations proposées au Musée du Futur (Défi A2TS).",
};

export default async function InfoIntoxPage() {
  let exhibitions: Array<{
    id: string;
    title: string;
    category: string;
    era_start: number;
    era_end: number;
  }> = [];

  try {
    const list = await getPublishedExhibitions();
    exhibitions = list.map((e) => ({
      id: e.id,
      title: e.title,
      category: e.category,
      era_start: e.era_start,
      era_end: e.era_end,
    }));
  } catch {
    exhibitions = [];
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white">
      <AmbientField />
      <Navbar />
      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <InfoIntoxStudio exhibitions={exhibitions} />
      </main>
      <Footer />
    </div>
  );
}
