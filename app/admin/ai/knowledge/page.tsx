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
    <div className="min-h-screen bg-[#030712]">
      <header className="border-b border-white/10 bg-[#030712]/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-[10px] text-cyan-300">AI INTELLIGENCE</p>
            <p className="font-display text-sm font-semibold text-white">Knowledge Base</p>
          </div>
          <Link href="/admin/ai" className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300">Dashboard</Link>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div>
          <p className="font-mono text-[10px] tracking-[0.22em] text-violet-300 uppercase">Corpus management</p>
          <h1 className="font-display mt-2 text-3xl font-bold text-white">Base documentaire</h1>
        </div>
        <div className="mt-8">
          <KnowledgeManager documents={documents} exhibitions={exhibitions} />
        </div>
      </main>
    </div>
  );
}
