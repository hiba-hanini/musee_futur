import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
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
    <div className="flex min-h-screen flex-col bg-[#FBF5D2]">
      <Navbar />
      <main id="main-content" className="flex-1">
        <InfoIntoxStudio exhibitions={exhibitions} />
      </main>
      <Footer />
    </div>
  );
}
