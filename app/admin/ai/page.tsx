import Link from "next/link";
import { Activity, AlertTriangle, BrainCircuit, FileText, Layers3, Search } from "lucide-react";
import { requireAdminUser } from "@/lib/supabase/auth";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { formatDateFr } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = { title: "AI Intelligence" };

export default async function AiDashboardPage() {
  await requireAdminUser();
  const supabase = createServiceRoleSupabaseClient();

  const [
    documents,
    chunks,
    analyses,
    suggestions,
    activity,
  ] = await Promise.all([
    supabase.from("documents").select("id, processing_status"),
    supabase.from("document_chunks").select("id", { count: "exact", head: true }),
    supabase.from("document_analyses").select("id, problem_count, created_at"),
    supabase.from("document_suggestions").select("id, status, severity"),
    supabase
      .from("ai_activity")
      .select("id, action, document_title, status, details, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const docs = documents.data ?? [];
  const indexed = docs.filter((doc) => doc.processing_status === "indexed").length;
  const problemCount =
    (analyses.data ?? []).reduce((sum, analysis) => sum + (analysis.problem_count ?? 0), 0);
  const pending =
    (suggestions.data ?? []).filter((suggestion) => suggestion.status === "pending").length;

  const cards = [
    { label: "Documents disponibles", value: docs.length, icon: FileText },
    { label: "Documents indexés", value: indexed, icon: Search },
    { label: "Chunks enregistrés", value: chunks.count ?? 0, icon: Layers3 },
    { label: "Analyses effectuées", value: analyses.data?.length ?? 0, icon: BrainCircuit },
    { label: "Problèmes détectés", value: problemCount, icon: AlertTriangle },
    { label: "Suggestions en attente", value: pending, icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-[#F6F6F6] text-[#1A1A1A]">
      <header className="sticky top-0 z-40 border-b border-[#222222] bg-black text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-lg font-medium text-white">
              AI Document Intelligence
            </p>
            <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#FFDB7D] uppercase">
              MUSEUM RAG OPERATIONS
            </p>
          </div>
          <nav className="flex items-center gap-2.5">
            <Link
              href="/admin"
              className="font-louvre-label rounded-full border border-[#444444] px-4 py-2 text-[11px] font-semibold tracking-wider text-white uppercase hover:border-white"
            >
              Administration
            </Link>
            <Link
              href="/admin/ai/knowledge"
              className="font-louvre-label rounded-full bg-[#007A7C] px-4 py-2 text-[11px] font-semibold tracking-wider text-white uppercase hover:bg-[#005F61]"
            >
              Knowledge base
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-louvre-label text-[10px] font-semibold tracking-[0.22em] text-[#007A7C] uppercase">
              System overview
            </p>
            <h1 className="font-display mt-2 text-4xl font-normal text-black sm:text-5xl">
              Intelligence documentaire
            </h1>
          </div>
          <Link
            href="/admin/ai/knowledge"
            className="font-louvre-label rounded-full bg-black px-5 py-2.5 text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#007A7C]"
          >
            Gérer les connaissances
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="border border-[#E5E5E5] bg-white p-6"
              >
                <div className="flex items-center justify-between">
                  <p className="font-louvre-label text-[10px] font-semibold tracking-wider text-[#5A5A5A] uppercase">
                    {card.label}
                  </p>
                  <Icon className="h-4 w-4 text-[#007A7C]" />
                </div>
                <p className="font-display mt-3 text-4xl font-normal text-black">
                  {card.value}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="border border-[#E5E5E5] bg-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#7A5610] uppercase">
                  Index evolution
                </p>
                <h2 className="font-display mt-1 text-2xl font-normal text-black">
                  Évolution du corpus
                </h2>
              </div>
              <span className="font-louvre-label rounded-full border border-[#C5A059]/60 bg-[#FAF4E6] px-3 py-1 text-[10px] font-semibold text-[#7A5610] uppercase">
                {indexed}/{docs.length} indexés
              </span>
            </div>
            <div className="mt-6 flex h-44 items-end gap-2">
              {docs.length === 0 ? (
                <div className="flex h-full w-full items-center justify-center text-xs text-[#5A5A5A]">
                  Aucun document indexable.
                </div>
              ) : (
                docs.slice(-14).map((doc, index) => (
                  <div key={doc.id} className="flex h-full flex-1 items-end">
                    <div
                      className={`w-full ${
                        doc.processing_status === "indexed"
                          ? "bg-[#007A7C]"
                          : "bg-[#C6C6C6]"
                      }`}
                      style={{
                        height: `${Math.max(12, ((index + 3) / (docs.length + 3)) * 100)}%`,
                      }}
                    />
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="border border-[#E5E5E5] bg-white p-6">
            <p className="font-louvre-label text-[10px] font-semibold tracking-[0.18em] text-[#007A7C] uppercase">
              Problems
            </p>
            <h2 className="font-display mt-1 text-2xl font-normal text-black">
              Répartition des problèmes
            </h2>
            <div className="mt-6 space-y-4">
              {["critical", "high", "medium", "low"].map((severity) => {
                const count = (suggestions.data ?? []).filter(
                  (item) => item.severity === severity
                ).length;
                const pct = Math.min(
                  100,
                  (suggestions.data?.length ?? 0)
                    ? (count / (suggestions.data?.length ?? 1)) * 100
                    : 0
                );
                return (
                  <div key={severity}>
                    <div className="flex justify-between text-xs text-[#333333]">
                      <span className="font-louvre-label text-[10px] font-semibold tracking-wider uppercase">
                        {severity}
                      </span>
                      <span className="font-mono">{count}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden bg-[#E5E5E5]">
                      <div
                        className="h-full bg-[#007A7C]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <section className="mt-6 border border-[#E5E5E5] bg-white p-6">
          <h2 className="font-display text-2xl font-normal text-black">
            Activité récente
          </h2>
          <div className="mt-4 divide-y divide-[#E5E5E5]">
            {(activity.data ?? []).length === 0 ? (
              <p className="py-8 text-center text-xs text-[#5A5A5A]">
                Aucune opération enregistrée.
              </p>
            ) : (
              (activity.data ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 py-3.5"
                >
                  <div>
                    <p className="text-sm font-medium text-black">
                      {item.action}
                    </p>
                    <p className="mt-0.5 text-xs text-[#5A5A5A]">
                      {item.document_title ?? "Opération système"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-louvre-label text-[10px] font-semibold uppercase ${
                        item.status === "failed"
                          ? "text-[#9B2226]"
                          : "text-[#007A7C]"
                      }`}
                    >
                      {item.status}
                    </p>
                    <p className="mt-1 text-[11px] text-[#707070]">
                      {formatDateFr(item.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
