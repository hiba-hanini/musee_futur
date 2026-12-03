"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, UploadCloud, RefreshCw, Trash2, BrainCircuit, FileText } from "lucide-react";
import type {
  ExhibitionWithCounts,
  MuseumDocumentWithRelations,
} from "@/types/museum";
import {
  deleteDocumentAction,
  reindexDocumentAction,
  reindexAllDocumentsAction,
  uploadDocumentAction,
} from "@/app/admin/actions";
import { formatDateFr } from "@/lib/utils";

interface KnowledgeManagerProps {
  documents: MuseumDocumentWithRelations[];
  exhibitions: ExhibitionWithCounts[];
}

export function KnowledgeManager({ documents, exhibitions }: KnowledgeManagerProps) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [status, setStatus] = React.useState("all");
  const [exhibitionId, setExhibitionId] = React.useState("all");
  const [dragging, setDragging] = React.useState(false);
  const [file, setFile] = React.useState<File | null>(null);
  const [title, setTitle] = React.useState("");
  const [pending, setPending] = React.useState(false);
  const [feedback, setFeedback] = React.useState("");

  const filtered = documents.filter((document) => {
    const matchesQuery =
      !query ||
      document.title.toLowerCase().includes(query.toLowerCase()) ||
      document.description.toLowerCase().includes(query.toLowerCase());
    const matchesStatus =
      status === "all" || document.processing_status === status;
    const matchesExhibition =
      exhibitionId === "all" || document.exhibition_id === exhibitionId;
    return matchesQuery && matchesStatus && matchesExhibition;
  });

  async function upload() {
    if (!file) return;
    if (exhibitionId === "all") {
      setFeedback("Sélectionnez une exposition avant d'importer le document.");
      return;
    }
    setPending(true);
    setFeedback("");
    const form = new FormData();
    form.set("title", title || file.name.replace(/\.[^.]+$/, ""));
    form.set("description", "");
    form.set("exhibition_id", exhibitionId === "all" ? "" : exhibitionId);
    form.set("artifact_id", "");
    form.set("file", file);
    const result = await uploadDocumentAction(form);
    setPending(false);
    if (!result.success) {
      setFeedback(result.error ?? "Erreur d'import.");
      return;
    }
    setFile(null);
    setTitle("");
    setFeedback("Document importé et pipeline d'indexation exécuté.");
    router.refresh();
  }

  async function reindex(id: string) {
    setPending(true);
    const result = await reindexDocumentAction(id);
    setPending(false);
    setFeedback(result.success ? "Réindexation terminée." : result.error ?? "Échec.");
    router.refresh();
  }

  async function reindexAll() {
    if (!window.confirm("Réindexer tous les documents avec Gemini en 1536 dimensions ?")) return;
    setPending(true);
    const result = await reindexAllDocumentsAction();
    setPending(false);
    setFeedback(
      result.success
        ? `${result.data?.total ?? 0} document(s) réindexé(s) avec Gemini.`
        : result.error ?? "Échec de la réindexation globale."
    );
    router.refresh();
  }

  async function remove(id: string, name: string) {
    if (!window.confirm(`Supprimer définitivement « ${name} » ?`)) return;
    setPending(true);
    const result = await deleteDocumentAction(id);
    setPending(false);
    setFeedback(result.success ? "Document supprimé." : result.error ?? "Échec.");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <section
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          const dropped = event.dataTransfer.files[0];
          if (dropped) setFile(dropped);
        }}
        className={`border border-dashed p-6 transition-colors ${
          dragging ? "border-[#007A7C] bg-[#EEF7F7]" : "border-[#C6C6C6] bg-white"
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <UploadCloud className="h-7 w-7 text-[#007A7C]" />
          <p className="font-display mt-3 text-lg font-medium text-black">
            Importer dans le corpus
          </p>
          <p className="mt-1 text-xs text-[#5A5A5A]">PDF, DOCX ou TXT jusqu&apos;à 20 Mo</p>
          <label className="font-louvre-label mt-4 cursor-pointer rounded-full border border-[#007A7C] bg-[#EEF7F7] px-5 py-2 text-[11px] font-semibold tracking-wider text-[#005F61] uppercase hover:bg-[#007A7C] hover:text-white">
            Choisir un fichier
            <input
              type="file"
              accept=".pdf,.txt,.docx"
              className="hidden"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            />
          </label>
          {file && (
            <div className="mt-4 flex items-center gap-3 border border-[#E5E5E5] bg-[#F6F6F6] px-4 py-2">
              <FileText className="h-4 w-4 text-[#007A7C]" />
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={file.name}
                className="min-w-52 bg-transparent text-xs text-black outline-none"
              />
              <button
                type="button"
                onClick={() => void upload()}
                disabled={pending}
                className="font-louvre-label cursor-pointer rounded-full bg-black px-4 py-1.5 text-[10px] font-semibold tracking-wider text-white uppercase hover:bg-[#007A7C]"
              >
                Indexer
              </button>
            </div>
          )}
        </div>
      </section>

      {feedback && (
        <div className="border border-[#007A7C]/35 bg-[#EEF7F7] px-4 py-3 text-xs text-[#005F61]">
          {feedback}
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => void reindexAll()}
          disabled={pending}
          className="font-louvre-label inline-flex cursor-pointer items-center gap-2 rounded-full border border-black bg-white px-5 py-2.5 text-[11px] font-semibold tracking-wider text-black uppercase transition-colors hover:bg-black hover:text-white disabled:opacity-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Réindexer tout avec Gemini
        </button>
      </div>

      <div className="flex flex-col gap-3 border border-[#E5E5E5] bg-white p-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 border border-[#C6C6C6] bg-white px-3">
          <Search className="h-4 w-4 text-[#5A5A5A]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un document"
            className="h-10 flex-1 bg-transparent text-xs text-[#1A1A1A] outline-none placeholder:text-[#707070]"
          />
        </div>
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="h-10 border border-[#C6C6C6] bg-white px-3 text-xs text-[#1A1A1A]"
        >
          <option value="all">Tous les statuts</option>
          <option value="uploaded">Uploaded</option>
          <option value="processing">Processing</option>
          <option value="indexed">Indexed</option>
          <option value="failed">Failed</option>
        </select>
        <select
          value={exhibitionId}
          onChange={(event) => setExhibitionId(event.target.value)}
          className="h-10 max-w-64 border border-[#C6C6C6] bg-white px-3 text-xs text-[#1A1A1A]"
        >
          <option value="all">Toutes les expositions</option>
          {exhibitions.map((exhibition) => (
            <option key={exhibition.id} value={exhibition.id}>
              {exhibition.title}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden border border-[#E5E5E5] bg-white">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#5A5A5A]">
            Aucun document correspondant.
          </div>
        ) : (
          filtered.map((document) => (
            <div
              key={document.id}
              className="flex flex-col gap-4 border-b border-[#E5E5E5] p-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 shrink-0 text-[#007A7C]" />
                  <p className="truncate text-sm font-medium text-black">
                    {document.title}
                  </p>
                </div>
                <p className="mt-1 text-[11px] text-[#5A5A5A]">
                  {document.exhibition?.title ?? "Corpus général"} ·{" "}
                  {formatDateFr(document.created_at)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={`font-louvre-label rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase ${
                    document.processing_status === "indexed"
                      ? "border-[#007A7C]/40 bg-[#EEF7F7] text-[#005F61]"
                      : document.processing_status === "failed"
                        ? "border-[#9B2226]/35 bg-[#FBEAEA] text-[#9B2226]"
                        : "border-[#C5A059]/60 bg-[#FAF4E6] text-[#7A5610]"
                  }`}
                >
                  {document.processing_status}
                </span>
                <button
                  type="button"
                  onClick={() => void reindex(document.id)}
                  disabled={pending}
                  title="Réindexer"
                  className="cursor-pointer border border-[#C6C6C6] p-2 text-[#5A5A5A] hover:border-black hover:text-black"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
                <Link
                  href={`/admin/ai/analysis/${document.id}`}
                  title="Analyser"
                  className="border border-[#007A7C]/40 bg-[#EEF7F7] p-2 text-[#007A7C] hover:border-[#007A7C]"
                >
                  <BrainCircuit className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => void remove(document.id, document.title)}
                  disabled={pending}
                  title="Supprimer"
                  className="cursor-pointer border border-[#C6C6C6] p-2 text-[#5A5A5A] hover:border-[#9B2226] hover:bg-[#FBEAEA] hover:text-[#9B2226]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
