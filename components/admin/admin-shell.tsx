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
    <div className="min-h-screen bg-[#FBF5D2] text-[#441004]">
      <header className="sticky top-0 z-40 border-b border-[#79380B]/15 bg-[#FBF5D2]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/ai"
              className="inline-flex h-9 items-center gap-1.5 border border-[#79380B]/25 px-3.5 text-xs font-semibold text-[#79380B]"
            >
              Intelligence IA
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/15 text-violet-200">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="font-display text-sm font-semibold text-[#441004]">
                Administration • Musée du Futur
              </p>
              <p className="text-[11px] text-[#79380B]/70">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 border border-[#79380B]/25 px-3.5 text-xs font-semibold text-[#441004]"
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
            <div className="flex items-center justify-between text-xs text-[#441004]/65">
              <span>Expositions</span>
              <Compass className="h-4 w-4 text-[#79380B]" />
            </div>
            <p className="font-display mt-2 text-3xl font-bold text-[#441004]">
              {exhibitions.length}
            </p>
            <p className="mt-1 text-xs font-semibold text-[#79380B]">
              {publishedCount} publiée{publishedCount > 1 ? "s" : ""}
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#441004]/65">
              <span>Œuvres archivées</span>
              <Shapes className="h-4 w-4 text-[#79380B]" />
            </div>
            <p className="font-display mt-2 text-3xl font-bold text-[#441004]">
              {artifacts.length}
            </p>
            <p className="mt-1 text-xs text-[#441004]/60">
              Associées aux galeries
            </p>
          </div>

          <div className="glass-panel rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-[#441004]/65">
              <span>Documents corpus</span>
              <FileText className="h-4 w-4 text-[#79380B]" />
            </div>
            <p className="font-display mt-2 text-3xl font-bold text-[#441004]">
              {documents.length}
            </p>
            <p className="mt-1 text-xs text-[#79380B]">
              Corpus documentaire
            </p>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#79380B]/15 pb-4">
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
                  "inline-flex items-center gap-2 border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer",
                  active
                    ? "border-[#79380B] bg-[#79380B] text-[#FBF5D2]"
                    : "border-[#79380B]/20 bg-white/50 text-[#441004]/70 hover:border-[#79380B]"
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
