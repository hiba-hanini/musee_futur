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
    <div className="min-h-screen bg-[#F6F6F6] text-[#1A1A1A]">
      <header className="sticky top-0 z-40 border-b border-[#222222] bg-black text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/ai"
              className="font-louvre-label inline-flex h-9 items-center gap-1.5 rounded-full bg-[#007A7C] px-4 text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:bg-[#005F61]"
            >
              AI Intelligence
            </Link>
            <div className="flex h-9 w-9 items-center justify-center border border-[#333333] bg-[#1A1A1A] text-[#FFDB7D]">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="font-display text-base font-medium text-white">
                Administration • Musée du Futur
              </p>
              <p className="font-mono text-[11px] text-[#C6C6C6]">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="font-louvre-label inline-flex h-9 items-center gap-1.5 rounded-full border border-[#444444] px-4 text-[11px] font-semibold tracking-wider text-white uppercase transition-colors hover:border-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Voir le musée
            </Link>
            <form action={signOutAdminAction}>
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="text-[#C6C6C6] hover:bg-[#1A1A1A] hover:text-white"
              >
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
          <div className="border border-[#E5E5E5] bg-white p-6">
            <div className="flex items-center justify-between text-xs text-[#5A5A5A]">
              <span className="font-louvre-label text-[10px] font-semibold tracking-wider uppercase">
                Expositions
              </span>
              <Compass className="h-4 w-4 text-[#007A7C]" />
            </div>
            <p className="font-display mt-2 text-4xl font-normal text-black">
              {exhibitions.length}
            </p>
            <p className="mt-1 text-xs font-medium text-[#007A7C]">
              {publishedCount} publiée{publishedCount > 1 ? "s" : ""}
            </p>
          </div>

          <div className="border border-[#E5E5E5] bg-white p-6">
            <div className="flex items-center justify-between text-xs text-[#5A5A5A]">
              <span className="font-louvre-label text-[10px] font-semibold tracking-wider uppercase">
                Œuvres archivées
              </span>
              <Shapes className="h-4 w-4 text-[#7A5610]" />
            </div>
            <p className="font-display mt-2 text-4xl font-normal text-black">
              {artifacts.length}
            </p>
            <p className="mt-1 text-xs text-[#5A5A5A]">
              Associées aux galeries
            </p>
          </div>

          <div className="border border-[#E5E5E5] bg-white p-6">
            <div className="flex items-center justify-between text-xs text-[#5A5A5A]">
              <span className="font-louvre-label text-[10px] font-semibold tracking-wider uppercase">
                Documents corpus
              </span>
              <FileText className="h-4 w-4 text-[#007A7C]" />
            </div>
            <p className="font-display mt-2 text-4xl font-normal text-black">
              {documents.length}
            </p>
            <p className="mt-1 text-xs font-medium text-[#007A7C]">
              Stockés sur Supabase Storage
            </p>
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mt-8 flex flex-wrap gap-2 border-b border-[#E5E5E5] pb-4">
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
                  "font-louvre-label inline-flex cursor-pointer items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors",
                  active
                    ? "border-black bg-black text-white"
                    : "border-[#C6C6C6] bg-white text-[#333333] hover:border-black hover:text-black"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[10px]",
                    active
                      ? "bg-[#007A7C] text-white"
                      : "bg-[#F6F6F6] text-[#5A5A5A]"
                  )}
                >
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
