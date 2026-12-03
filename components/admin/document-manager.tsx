"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCode2,
  FileText,
  Layers,
  Trash2,
  UploadCloud,
} from "lucide-react";
import {
  deleteDocumentAction,
  uploadDocumentAction,
} from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/fields";
import { DOCUMENT_PROCESSING_STAGES } from "@/lib/document-processing/stages";
import { PLANNED_RAG_STAGES } from "@/lib/rag/stages";
import { formatDateFr } from "@/lib/utils";
import type {
  ArtifactWithExhibition,
  ExhibitionWithCounts,
  MuseumDocumentWithRelations,
} from "@/types/museum";

interface DocumentManagerProps {
  exhibitions: ExhibitionWithCounts[];
  artifacts: ArtifactWithExhibition[];
  documents: MuseumDocumentWithRelations[];
}

export function DocumentManager({
  exhibitions,
  artifacts,
  documents,
}: DocumentManagerProps) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [exhibitionId, setExhibitionId] = React.useState("");
  const [artifactId, setArtifactId] = React.useState("");
  const [file, setFile] = React.useState<File | null>(null);
  const [pending, setPending] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const filteredArtifacts = React.useMemo(() => {
    if (!exhibitionId) return artifacts;
    return artifacts.filter((a) => a.exhibition_id === exhibitionId);
  }, [artifacts, exhibitionId]);

  function handleExhibitionChange(nextExpoId: string) {
    setExhibitionId(nextExpoId);
    if (nextExpoId && artifactId) {
      const selectedArtifact = artifacts.find((a) => a.id === artifactId);
      if (selectedArtifact && selectedArtifact.exhibition_id !== nextExpoId) {
        setArtifactId("");
      }
    }
  }

  function handleArtifactChange(nextArtifactId: string) {
    setArtifactId(nextArtifactId);
    if (nextArtifactId && !exhibitionId) {
      const matched = artifacts.find((a) => a.id === nextArtifactId);
      if (matched) {
        setExhibitionId(matched.exhibition_id);
      }
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    if (!file) {
      setFeedback({
        type: "error",
        message: "Veuillez sélectionner un fichier PDF ou TXT.",
      });
      return;
    }

    if (!exhibitionId && !artifactId) {
      setFeedback({
        type: "error",
        message:
          "Associez le document à une exposition, à une œuvre, ou aux deux.",
      });
      return;
    }

    setPending(true);
    const formData = new FormData();
    formData.set("title", title);
    formData.set("description", description);
    formData.set("exhibition_id", exhibitionId);
    formData.set("artifact_id", artifactId);
    formData.set("file", file);

    const res = await uploadDocumentAction(formData);
    setPending(false);

    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error ?? "Échec de l'import documentaire.",
      });
      return;
    }

    setTitle("");
    setDescription("");
    setExhibitionId("");
    setArtifactId("");
    setFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setFeedback({
      type: "success",
      message:
        "Document importé dans Supabase Storage et enregistré dans PostgreSQL (statut : uploaded).",
    });
    router.refresh();
  }

  async function handleDelete(doc: MuseumDocumentWithRelations) {
    if (!window.confirm(`Supprimer le document « ${doc.title} » ?`)) {
      return;
    }
    setPending(true);
    setFeedback(null);
    const res = await deleteDocumentAction(doc.id);
    setPending(false);
    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error ?? "Impossible de supprimer le document.",
      });
      return;
    }
    setFeedback({
      type: "success",
      message: `Document « ${doc.title} » supprimé.`,
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Formulaire d'import */}
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-2xl p-6 space-y-5"
      >
        <div className="border-b border-white/10 pb-4">
          <h2 className="font-display text-xl font-semibold text-white">
            Importer un document scientifique ou historique (PDF / DOCX / TXT)
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Le fichier est stocké dans le bucket{" "}
            <code className="font-mono text-cyan-300">museum-documents</code> et
            indexé dans{" "}
            <code className="font-mono text-cyan-300">public.documents</code>{" "}
            avec validation d&apos;association exposition / œuvre.
          </p>
        </div>

        {feedback && (
          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs ${
              feedback.type === "success"
                ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                : "border-rose-500/40 bg-rose-500/10 text-rose-200"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              Titre du document *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Dossier curatorial — Optique neuronale"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              Fichier source (.pdf, .docx ou .txt, max 20 Mo) *
            </label>
            <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cyan-400/45 bg-cyan-400/5 px-3.5 text-xs text-cyan-200 hover:bg-cyan-400/10">
              <UploadCloud className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {file ? file.name : "Sélectionner un fichier PDF, DOCX ou TXT"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.docx,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              Associer à une exposition
            </label>
            <Select
              value={exhibitionId}
              onChange={(e) => handleExhibitionChange(e.target.value)}
            >
              <option value="">— Aucune (ou via œuvre) —</option>
              {exhibitions.map((expo) => (
                <option key={expo.id} value={expo.id}>
                  {expo.title}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              Associer à une œuvre
            </label>
            <Select
              value={artifactId}
              onChange={(e) => handleArtifactChange(e.target.value)}
            >
              <option value="">— Aucune (document général d&apos;exposition) —</option>
              {filteredArtifacts.map((artifact) => (
                <option key={artifact.id} value={artifact.id}>
                  {artifact.title}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">
            Description documentaire
          </label>
          <Textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contexte du document, auteur ou résumé pour la future recherche RAG..."
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={pending}>
            <UploadCloud className="h-4 w-4" />
            {pending ? "Import en cours..." : "Importer dans Supabase Storage"}
          </Button>
        </div>
      </form>

      {/* Liste des documents */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">
          Documents importés ({documents.length})
        </h3>

        {documents.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            Aucun document importé pour le moment.
          </div>
        ) : (
          <div className="grid gap-4">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 md:flex-row md:items-center"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                    {doc.file_type === "pdf" ? (
                      <FileText className="h-5 w-5" />
                    ) : (
                      <FileCode2 className="h-5 w-5" />
                    )}
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="cyan">{doc.file_type}</Badge>
                      <Badge variant="violet">{doc.processing_status}</Badge>
                      {doc.exhibition && (
                        <span className="text-xs text-slate-300">
                          Exposition : <strong>{doc.exhibition.title}</strong>
                        </span>
                      )}
                      {doc.artifact && (
                        <span className="text-xs text-cyan-300">
                          Œuvre : <strong>{doc.artifact.title}</strong>
                        </span>
                      )}
                    </div>
                    <h4 className="font-display text-base font-semibold text-white">
                      {doc.title}
                    </h4>
                    {doc.description && (
                      <p className="max-w-2xl text-xs text-slate-400">
                        {doc.description}
                      </p>
                    )}
                    <p className="font-mono text-[11px] text-slate-500">
                      Importé le {formatDateFr(doc.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={doc.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/12 bg-white/5 px-3 text-xs text-cyan-200 hover:border-cyan-400/40"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Consulter
                  </a>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={pending}
                    onClick={() => handleDelete(doc)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Supprimer
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feuille de route technique RAG (transparente, non simulée) */}
      <div className="glass-panel rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Layers className="h-5 w-5 text-violet-300" />
            <div>
              <h3 className="font-display text-lg font-semibold text-white">
                Architecture du Pipeline Documentaire &amp; Futur RAG
              </h3>
              <p className="text-xs text-slate-400">
                Les étapes 1 à 2 sont actives ; les étapes 3 à 9 sont préparées
                dans <code className="font-mono text-cyan-300">lib/document-processing/</code>{" "}
                et <code className="font-mono text-violet-300">lib/rag/</code>{" "}
                pour une prochaine version (aucune simulation).
              </p>
            </div>
          </div>
          <Badge variant="violet">pgvector préparé</Badge>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {[...DOCUMENT_PROCESSING_STAGES, ...PLANNED_RAG_STAGES].map((stage) => {
            const implemented = stage.status === "implemented";
            return (
              <div
                key={stage.id}
                className={`rounded-xl border p-4 ${
                  implemented
                    ? "border-emerald-400/30 bg-emerald-500/5"
                    : "border-white/10 bg-slate-950/60"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate-400">
                    Étape {stage.step}
                  </span>
                  {implemented ? (
                    <Badge variant="emerald">Opérationnelle</Badge>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-400">
                      <Clock className="h-3 w-3 text-violet-300" />
                      Prochaine version
                    </span>
                  )}
                </div>
                <h4 className="font-display mt-2 text-sm font-semibold text-white">
                  {stage.label}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  {stage.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
