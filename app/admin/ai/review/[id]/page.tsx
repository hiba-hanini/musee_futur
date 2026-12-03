import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdminUser } from "@/lib/supabase/auth";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { ReviewActions } from "@/components/admin/review-actions";

export const dynamic = "force-dynamic";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminUser();
  const { id } = await params;
  const supabase = createServiceRoleSupabaseClient();
  const [documentResult, suggestionsResult] = await Promise.all([
    supabase
      .from("documents")
      .select("id, title, content")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("document_suggestions")
      .select("*")
      .eq("document_id", id)
      .order("created_at", { ascending: true }),
  ]);
  const document = documentResult.data;
  if (!document) notFound();

  const suggestions = suggestionsResult.data ?? [];

  return (
    <div className="min-h-screen bg-[#030712]">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-mono text-[10px] text-violet-300">DOCUMENT REVIEW STUDIO</p>
            <p className="mt-0.5 truncate text-sm text-white">{document.title}</p>
          </div>
          <Link href={`/admin/ai/analysis/${id}`} className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300">
            Retour à l&apos;analyse
          </Link>
        </div>
      </header>
      <main id="main-content" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {suggestions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/12 p-12 text-center text-sm text-slate-400">
            Aucun passage propos&eacute; pour validation.
          </div>
        ) : (
          <div className="space-y-5">
            {suggestions.map((suggestion) => (
              <article key={suggestion.id} className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950/55">
                <div className="grid lg:grid-cols-2">
                  <section className="border-b border-white/8 p-5 lg:border-r lg:border-b-0">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[9px] tracking-[0.16em] text-cyan-300 uppercase">Texte original</p>
                      <span className="rounded-full border border-white/10 px-2 py-1 font-mono text-[9px] text-slate-400">
                        {suggestion.status}
                      </span>
                    </div>
                    {suggestion.page_reference && (
                      <p className="mt-3 text-[10px] text-violet-300">{suggestion.page_reference}</p>
                    )}
                    <blockquote className="mt-4 rounded-xl border-l-2 border-cyan-400/50 bg-cyan-400/[0.04] p-4 text-sm leading-7 text-slate-200">
                      {suggestion.passage || suggestion.original_text || "Passage non fourni."}
                    </blockquote>
                    <details className="mt-4 text-xs text-slate-400">
                      <summary className="cursor-pointer text-cyan-300">Consulter le contexte original</summary>
                      <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-black/20 p-3 text-[11px] leading-5">
                        {document.content?.slice(0, 6000)}
                      </pre>
                    </details>
                  </section>

                  <section className="p-5">
                    <p className="font-mono text-[9px] tracking-[0.16em] text-violet-300 uppercase">Proposition de reformulation</p>
                    <p className="mt-4 rounded-xl border border-violet-400/15 bg-violet-400/[0.04] p-4 text-sm leading-7 text-slate-200">
                      {suggestion.proposed_text || "Aucune reformulation proposée."}
                    </p>
                    <div className="mt-4 space-y-3">
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400">Explication</p>
                        <p className="mt-1 text-xs leading-5 text-slate-300">{suggestion.explanation}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400">Justification</p>
                        <p className="mt-1 text-xs leading-5 text-slate-300">{suggestion.justification}</p>
                      </div>
                    </div>
                    <ReviewActions
                      suggestionId={suggestion.id}
                      originalText={suggestion.original_text}
                      proposedText={suggestion.proposed_text}
                    />
                  </section>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
