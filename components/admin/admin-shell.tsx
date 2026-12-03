"use client";

import * as React from "react";
import Link from "next/link";
import {
  Compass,
  ExternalLink,
  FileText,
  Layers,
  LogOut,
  Shapes,
  ShieldCheck,
} from "lucide-react";
import { signOutAdminAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  ArtifactWithExhibition,
  ExhibitionWithCounts,
  MuseumDocumentWithRelations,
} from "@/types/museum";
import { ExhibitionManager } from "./exhibition-manager";
import { ArtifactManager } from "./artifact-manager";
import { DocumentManager } from "./document-manager";

interface AdminShellProps {
  adminEmail: string;
  exhibitions: ExhibitionWithCounts[];
  artifacts: ArtifactWithExhibition[];
  documents: MuseumDocumentWithRelations[];
}

type AdminTab = "exhibitions" | "artifacts" | "documents";

export function AdminShell({
  adminEmail,
  exhibitions,
  artifacts,
  documents,
}: AdminShellProps) {
  const [activeTab, setActiveTab] = React.useState<AdminTab>("exhibitions");

  const publishedCount = exhibitions.filter(
    (e) => e.status === "published"
  ).length;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#030712]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/ai"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3.5 text-xs font-medium text-cyan-100 hover:border-cyan-300/60"
            >
              AI Intelligence
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15 text-violet-200">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-white">
                Administration • Musée du Futur
              </p>
              <p className="font-mono text-[11px] text-cyan-300/80">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-white/12 bg-white/5 px-3.5 text-xs font-medium text-slate-200 hover:border-cyan-400/40"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Voir le musée
            </Link>
            <form action={signOutAdminAction}>
              <Button type="submit" variant="ghost" size="sm">
                <LogOut className="h-3.5 w-3.5" />
                Déconnexion
              </Button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Expositions</span>
              <Compass className="h-4 w-4 text-cyan-300" />
            </div>
            <p className="font-display mt-2 text-3xl font-bold text-white">
              {exhibitions.length}
            </p>
            <p className="mt-1 text-xs text-emerald-300">
              {publishedCount} publiée{publishedCount > 1 ? "s" : ""}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Œuvres archivées</span>
              <Shapes className="h-4 w-4 text-violet-300" />
            </div>
            <p className="font-display mt-2 text-3xl font-bold text-white">
              {artifacts.length}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Associées aux galeries
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Documents corpus</span>
              <FileText className="h-4 w-4 text-blue-300" />
            </div>
            <p className="font-display mt-2 text-3xl font-bold text-white">
              {documents.length}
            </p>
            <p className="mt-1 text-xs text-cyan-300">
              Stockés sur Supabase Storage
            </p>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {[
            {
              id: "exhibitions" as const,
              label: "Expositions",
              icon: Compass,
              count: exhibitions.length,
            },
            {
              id: "artifacts" as const,
              label: "Œuvres",
              icon: Shapes,
              count: artifacts.length,
            },
            {
              id: "documents" as const,
              label: "Gestion documentaire & RAG",
              icon: Layers,
              count: documents.length,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all cursor-pointer",
                  active
                    ? "border-cyan-400/50 bg-cyan-400/15 text-cyan-100 shadow-[0_0_24px_-8px_rgba(34,211,238,0.6)]"
                    : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/25 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px]">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8">
          {activeTab === "exhibitions" && (
            <ExhibitionManager exhibitions={exhibitions} />
          )}
          {activeTab === "artifacts" && (
            <ArtifactManager exhibitions={exhibitions} artifacts={artifacts} />
          )}
          {activeTab === "documents" && (
            <DocumentManager
              exhibitions={exhibitions}
              artifacts={artifacts}
              documents={documents}
            />
          )}
        </div>
      </main>
    </div>
  );
}
