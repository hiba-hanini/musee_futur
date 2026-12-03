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
    { label: "Documents disponibles", value: docs.length, icon: FileText, tone: "cyan" },
    { label: "Documents indexés", value: indexed, icon: Search, tone: "emerald" },
    { label: "Chunks enregistrés", value: chunks.count ?? 0, icon: Layers3, tone: "violet" },
    { label: "Analyses effectuées", value: analyses.data?.length ?? 0, icon: BrainCircuit, tone: "blue" },
    { label: "Problèmes détectés", value: problemCount, icon: AlertTriangle, tone: "amber" },
    { label: "Suggestions en attente", value: pending, icon: Activity, tone: "rose" },
  ];

  return (
    <div className="min-h-screen bg-[#030712]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030712]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div>
            <p className="font-display text-sm font-semibold text-white">Intelligence documentaire</p>
            <p className="font-mono text-[10px] text-cyan-300">MUSEUM RAG OPERATIONS</p>
          </div>
          <nav className="flex items-center gap-2">
            <Link href="/admin" className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300">Administration</Link>
            <Link href="/admin/ai/knowledge" className="rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3 py-2 text-xs text-cyan-100">Knowledge base</Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.22em] text-cyan-300 uppercase">System overview</p>
            <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">Intelligence documentaire</h1>
          </div>
          <Link href="/admin/ai/knowledge" className="rounded-xl bg-cyan-300 px-4 py-2.5 text-xs font-bold text-slate-950">
            Gérer les connaissances
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="rounded-2xl border border-white/10 bg-white/[0.025] p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-400">{card.label}</p>
                  <Icon className="h-4 w-4 text-cyan-300" />
                </div>
                <p className="font-display mt-3 text-3xl font-bold text-white">{card.value}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-2xl border border-white/10 bg-slate-950/55 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-mono text-[9px] tracking-[0.18em] text-violet-300 uppercase">Index evolution</p>
                <h2 className="font-display mt-1 text-lg font-semibold text-white">Évolution du corpus</h2>
              </div>
              <span className="rounded-full border border-violet-400/20 px-2.5 py-1 font-mono text-[9px] text-violet-200">
                {indexed}/{docs.length} indexés
              </span>
            </div>
            <div className="mt-6 flex h-44 items-end gap-2">
              {docs.length === 0 ? (
                <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">Aucun document indexable.</div>
              ) : (
                docs.slice(-14).map((doc, index) => (
                  <div key={doc.id} className="flex h-full flex-1 items-end">
                    <div
                      className={`w-full rounded-t-md ${doc.processing_status === "indexed" ? "bg-cyan-400/70" : "bg-slate-700/70"}`}
                      style={{ height: `${Math.max(12, ((index + 3) / (docs.length + 3)) * 100)}%` }}
                    />
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-white/10 bg-slate-950/55 p-5">
            <p className="font-mono text-[9px] tracking-[0.18em] text-cyan-300 uppercase">Problems</p>
            <h2 className="font-display mt-1 text-lg font-semibold text-white">Répartition des problèmes</h2>
            <div className="mt-6 space-y-3">
              {["critical", "high", "medium", "low"].map((severity) => {
                const count = (suggestions.data ?? []).filter((item) => item.severity === severity).length;
                const pct = Math.min(100, (suggestions.data?.length ?? 0) ? (count / (suggestions.data?.length ?? 1)) * 100 : 0);
                return (
                  <div key={severity}>
                    <div className="flex justify-between text-xs text-slate-400">
                      <span className="capitalize">{severity}</span><span>{count}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div className="h-full bg-gradient-to-r from-cyan-400 to-violet-400" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <section className="mt-6 rounded-2xl border border-white/10 bg-slate-950/55 p-5">
          <h2 className="font-display text-lg font-semibold text-white">Activité récente</h2>
          <div className="mt-4 divide-y divide-white/8">
            {(activity.data ?? []).length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">Aucune opération enregistrée.</p>
            ) : (
              (activity.data ?? []).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-4 py-3">
                  <div>
                    <p className="text-sm text-slate-200">{item.action}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.document_title ?? "Opération système"}</p>
                  </div>
                  <div className="text-right">
                    <p className={`font-mono text-[9px] uppercase ${item.status === "failed" ? "text-rose-300" : "text-emerald-300"}`}>{item.status}</p>
                    <p className="mt-1 text-[10px] text-slate-500">{formatDateFr(item.created_at)}</p>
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
