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
    <div className="min-h-screen bg-[#F6F6F6] text-[#1A1A1A]">
      <header className="border-b border-[#222222] bg-black text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="min-w-0 pr-4">
            <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#FFDB7D] uppercase">
              DOCUMENT ANALYSIS STUDIO
            </p>
            <p className="font-display mt-0.5 truncate text-base text-white">
              {document?.title}
            </p>
          </div>
          <Link
            href="/admin/ai/knowledge"
            className="font-louvre-label shrink-0 rounded-full border border-[#444444] px-4 py-2 text-[11px] font-semibold tracking-wider text-white uppercase hover:border-white"
          >
            Knowledge base
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-4xl font-normal text-black">
              Analyse documentaire
            </h1>
            {analysis && (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5A5A5A]">
                {analysis.summary}
              </p>
            )}
          </div>
          <RunAnalysisButton documentId={id} />
        </div>

        {suggestions.length === 0 ? (
          <div className="mt-8 border border-dashed border-[#C6C6C6] bg-white p-12 text-center">
            <AlertTriangle className="mx-auto h-6 w-6 text-[#707070]" />
            <p className="mt-3 text-sm text-[#5A5A5A]">
              Aucune analyse disponible pour ce document.
            </p>
            {document?.processing_status !== "indexed" && (
              <p className="mt-1 text-xs font-medium text-[#7A5610]">
                Réindexez le document avant de lancer l&apos;analyse.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {suggestions.map((suggestion) => (
              <article
                key={suggestion.id}
                className="border border-[#E5E5E5] bg-white p-6"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#007A7C] uppercase">
                    {suggestion.type}
                  </span>
                  <span
                    className={`font-louvre-label rounded-full border px-2.5 py-0.5 text-[9px] font-semibold uppercase ${
                      suggestion.severity === "critical" ||
                      suggestion.severity === "high"
                        ? "border-[#9B2226]/35 bg-[#FBEAEA] text-[#9B2226]"
                        : "border-[#C5A059]/60 bg-[#FAF4E6] text-[#7A5610]"
                    }`}
                  >
                    {suggestion.severity}
                  </span>
                </div>
                {suggestion.passage && (
                  <blockquote className="mt-4 border-l-2 border-[#007A7C] bg-[#F6F6F6] p-3.5 text-xs italic leading-6 text-[#333333]">
                    {suggestion.passage}
                  </blockquote>
                )}
                <p className="mt-4 text-sm leading-6 text-[#1A1A1A]">
                  {suggestion.explanation}
                </p>
                <p className="mt-3 text-xs leading-5 text-[#5A5A5A]">
                  {suggestion.recommendation}
                </p>
                <Link
                  href={`/admin/ai/review/${id}`}
                  className="font-louvre-label mt-4 inline-flex text-[11px] font-semibold tracking-wider text-[#007A7C] uppercase hover:text-black"
                >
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
