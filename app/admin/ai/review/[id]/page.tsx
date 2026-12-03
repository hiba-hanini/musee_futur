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
    <div className="min-h-screen bg-[#F6F6F6] text-[#1A1A1A]">
      <header className="border-b border-[#222222] bg-black text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="min-w-0 pr-4">
            <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#FFDB7D] uppercase">
              DOCUMENT REVIEW STUDIO
            </p>
            <p className="font-display mt-0.5 truncate text-base text-white">
              {document.title}
            </p>
          </div>
          <Link
            href={`/admin/ai/analysis/${id}`}
            className="font-louvre-label shrink-0 rounded-full border border-[#444444] px-4 py-2 text-[11px] font-semibold tracking-wider text-white uppercase hover:border-white"
          >
            Retour à l&apos;analyse
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {suggestions.length === 0 ? (
          <div className="border border-dashed border-[#C6C6C6] bg-white p-12 text-center text-sm text-[#5A5A5A]">
            Aucun passage propos&eacute; pour validation.
          </div>
        ) : (
          <div className="space-y-6">
            {suggestions.map((suggestion) => (
              <article
                key={suggestion.id}
                className="overflow-hidden border border-[#E5E5E5] bg-white"
              >
                <div className="grid lg:grid-cols-2">
                  <section className="border-b border-[#E5E5E5] p-6 lg:border-r lg:border-b-0">
                    <div className="flex items-center justify-between">
                      <p className="font-louvre-label text-[10px] font-semibold tracking-[0.16em] text-[#007A7C] uppercase">
                        Texte original
                      </p>
                      <span className="font-louvre-label rounded-full border border-[#E5E5E5] bg-[#F6F6F6] px-2.5 py-0.5 text-[9px] font-semibold text-[#5A5A5A] uppercase">
                        {suggestion.status}
                      </span>
                    </div>
                    {suggestion.page_reference && (
                      <p className="font-louvre-label mt-3 text-[10px] font-medium text-[#7A5610]">
                        {suggestion.page_reference}
                      </p>
                    )}
                    <blockquote className="mt-4 border-l-2 border-[#007A7C] bg-[#EEF7F7] p-4 text-sm leading-7 text-[#1A1A1A]">
                      {suggestion.passage ||
                        suggestion.original_text ||
                        "Passage non fourni."}
                    </blockquote>
                    <details className="mt-4 text-xs text-[#5A5A5A]">
                      <summary className="font-louvre-label cursor-pointer text-[11px] font-semibold text-[#007A7C] uppercase">
                        Consulter le contexte original
                      </summary>
                      <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap border border-[#E5E5E5] bg-[#F6F6F6] p-3 text-[11px] leading-5 text-[#333333]">
                        {document.content?.slice(0, 6000)}
                      </pre>
                    </details>
                  </section>

                  <section className="p-6">
                    <p className="font-louvre-label text-[10px] font-semibold tracking-[0.16em] text-[#7A5610] uppercase">
                      Proposition de reformulation
                    </p>
                    <p className="mt-4 border border-[#C5A059]/45 bg-[#FAF4E6] p-4 text-sm leading-7 text-[#1A1A1A]">
                      {suggestion.proposed_text || "Aucune reformulation proposée."}
                    </p>
                    <div className="mt-4 space-y-3">
                      <div>
                        <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                          Explication
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#333333]">
                          {suggestion.explanation}
                        </p>
                      </div>
                      <div>
                        <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                          Justification
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#333333]">
                          {suggestion.justification}
                        </p>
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
