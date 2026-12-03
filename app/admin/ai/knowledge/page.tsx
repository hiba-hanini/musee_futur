import Link from "next/link";
import { requireAdminUser } from "@/lib/supabase/auth";
import { getAdminDocuments } from "@/lib/services/documents";
import { getAdminExhibitions } from "@/lib/services/exhibitions";
import { KnowledgeManager } from "@/components/admin/knowledge-manager";

export const dynamic = "force-dynamic";

export const metadata = { title: "Knowledge Base IA" };

export default async function KnowledgePage() {
  await requireAdminUser();
  const [documents, exhibitions] = await Promise.all([
    getAdminDocuments(),
    getAdminExhibitions(),
  ]);

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#1A1A1A]">
      <header className="border-b border-[#222222] bg-black text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#FFDB7D] uppercase">
              AI INTELLIGENCE
            </p>
            <p className="font-display text-lg font-medium text-white">
              Knowledge Base
            </p>
          </div>
          <Link
            href="/admin/ai"
            className="font-louvre-label rounded-full border border-[#444444] px-4 py-2 text-[11px] font-semibold tracking-wider text-white uppercase hover:border-white"
          >
            Dashboard
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <p className="font-louvre-label text-[10px] font-semibold tracking-[0.22em] text-[#007A7C] uppercase">
            Corpus management
          </p>
          <h1 className="font-display mt-2 text-4xl font-normal text-black">
            Base documentaire
          </h1>
        </div>
        <div className="mt-8">
          <KnowledgeManager documents={documents} exhibitions={exhibitions} />
        </div>
      </main>
    </div>
  );
}
