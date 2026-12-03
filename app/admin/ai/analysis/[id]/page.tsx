import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { requireAdminUser } from "@/lib/supabase/auth";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { RunAnalysisButton } from "@/components/admin/analysis-actions";

export const dynamic = "force-dynamic";

export default async function AnalysisPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminUser();
  const { id } = await params;
  const supabase = createServiceRoleSupabaseClient();
  const [documentResult, analysisResult] = await Promise.all([
    supabase.from("documents").select("id, title, content, processing_status").eq("id", id).maybeSingle(),
    supabase
      .from("document_analyses")
      .select("id, summary, problem_count, result, created_at")
      .eq("document_id", id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  const document = documentResult.data;
  if (!document) notFound();
  const analysis = analysisResult.data;
  const suggestions =
    analysis
      ? (await supabase
          .from("document_suggestions")
          .select("*")
          .eq("analysis_id", analysis.id)
          .order("created_at", { ascending: true })).data ?? []
      : [];

  return (
    <div className="min-h-screen bg-[#030712]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-[10px] text-cyan-300">DOCUMENT ANALYSIS STUDIO</p>
            <p className="font-display mt-0.5 truncate text-sm text-white">{document?.title}</p>
          </div>
          <Link href="/admin/ai/knowledge" className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300">Knowledge base</Link>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Analyse documentaire</h1>
            {analysis && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{analysis.summary}</p>}
          </div>
          <RunAnalysisButton documentId={id} />
        </div>

        {suggestions.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-white/12 p-12 text-center">
            <AlertTriangle className="mx-auto h-6 w-6 text-slate-500" />
            <p className="mt-3 text-sm text-slate-400">Aucune analyse disponible pour ce document.</p>
            {document?.processing_status !== "indexed" && (
              <p className="mt-1 text-xs text-amber-300">Réindexez le document avant de lancer l&apos;analyse.</p>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {suggestions.map((suggestion) => (
              <article key={suggestion.id} className="rounded-2xl border border-white/10 bg-slate-950/55 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[9px] uppercase text-cyan-300">{suggestion.type}</span>
                  <span className={`rounded-full border px-2 py-1 font-mono text-[9px] uppercase ${
                    suggestion.severity === "critical" || suggestion.severity === "high"
                      ? "border-rose-400/30 text-rose-300"
                      : "border-violet-400/30 text-violet-300"
                  }`}>{suggestion.severity}</span>
                </div>
                {suggestion.passage && (
                  <blockquote className="mt-4 border-l-2 border-cyan-400/40 pl-3 text-xs italic leading-6 text-slate-300">
                    {suggestion.passage}
                  </blockquote>
                )}
                <p className="mt-4 text-sm leading-6 text-slate-300">{suggestion.explanation}</p>
                <p className="mt-3 text-xs leading-5 text-slate-500">{suggestion.recommendation}</p>
                <Link href={`/admin/ai/review/${id}`} className="mt-4 inline-flex text-xs text-cyan-300">
                  Ouvrir dans le Review Studio →
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
