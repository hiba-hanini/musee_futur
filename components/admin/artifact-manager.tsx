"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  createArtifactAction,
  deleteArtifactAction,
  updateArtifactAction,
} from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/fields";
import type { ArtifactWithExhibition, ExhibitionWithCounts } from "@/types/museum";

interface ArtifactManagerProps {
  exhibitions: ExhibitionWithCounts[];
  artifacts: ArtifactWithExhibition[];
}

const DEFAULT_METADATA = `{
  "statut_corpus": "Œuvre fictive spéculative",
  "materiaux": ["Verre borosilicate", "Titane"],
  "indice_conservation": "NEW-001"
}`;

export function ArtifactManager({
  exhibitions,
  artifacts,
}: ArtifactManagerProps) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<ArtifactWithExhibition | null>(
    null
  );
  const [exhibitionId, setExhibitionId] = React.useState(
    exhibitions[0]?.id ?? ""
  );
  const [title, setTitle] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [historicalPeriod, setHistoricalPeriod] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("/images/artifact-perceptron.svg");
  const [description, setDescription] = React.useState("");
  const [metadataJson, setMetadataJson] = React.useState(DEFAULT_METADATA);
  const [imageFile, setImageFile] = React.useState<File | null>(null);
  const [pending, setPending] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const effectiveExhibitionId = exhibitionId || exhibitions[0]?.id || "";

  function resetForm() {
    setEditing(null);
    setExhibitionId(exhibitions[0]?.id ?? "");
    setTitle("");
    setCategory("");
    setHistoricalPeriod("");
    setImageUrl("/images/artifact-perceptron.svg");
    setDescription("");
    setMetadataJson(DEFAULT_METADATA);
    setImageFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function startEdit(artifact: ArtifactWithExhibition) {
    setEditing(artifact);
    setExhibitionId(artifact.exhibition_id);
    setTitle(artifact.title);
    setCategory(artifact.category);
    setHistoricalPeriod(artifact.historical_period);
    setImageUrl(artifact.image_url);
    setDescription(artifact.description);
    setMetadataJson(JSON.stringify(artifact.metadata ?? {}, null, 2));
    setImageFile(null);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);

    const formData = new FormData();
    formData.set("exhibition_id", effectiveExhibitionId);
    formData.set("title", title);
    formData.set("category", category);
    formData.set("historical_period", historicalPeriod);
    formData.set("image_url", imageUrl);
    formData.set("description", description);
    formData.set("metadata", metadataJson);
    if (imageFile) {
      formData.set("image_file", imageFile);
    }

    const res = editing
      ? await updateArtifactAction(editing.id, formData)
      : await createArtifactAction(formData);

    setPending(false);
    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error ?? "Impossible d'enregistrer l'œuvre.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message: editing
        ? "Œuvre mise à jour avec succès."
        : "Nouvelle œuvre ajoutée au catalogue.",
    });
    resetForm();
    router.refresh();
  }

  async function handleDelete(artifact: ArtifactWithExhibition) {
    if (!window.confirm(`Supprimer l'œuvre « ${artifact.title} » ?`)) {
      return;
    }
    setPending(true);
    setFeedback(null);
    const res = await deleteArtifactAction(artifact.id);
    setPending(false);
    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error ?? "Erreur lors de la suppression.",
      });
      return;
    }
    if (editing?.id === artifact.id) resetForm();
    setFeedback({
      type: "success",
      message: `Œuvre « ${artifact.title} » supprimée.`,
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="glass-panel rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              {editing ? `Modifier : ${editing.title}` : "Ajouter une œuvre"}
            </h2>
            <p className="text-xs text-slate-400">
              Chaque œuvre est rattachée à une exposition dans{" "}
              <code className="font-mono text-cyan-300">public.artifacts</code>.
            </p>
          </div>
          {editing && (
            <Button variant="ghost" size="sm" onClick={resetForm}>
              Annuler la modification
            </Button>
          )}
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

        {exhibitions.length === 0 ? (
          <div className="rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200">
            Créez d&apos;abord au moins une exposition avant d&apos;ajouter une
            œuvre.
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Exposition associée *
                </label>
                <Select
                  required
                  value={effectiveExhibitionId}
                  onChange={(e) => setExhibitionId(e.target.value)}
                >
                  {exhibitions.map((expo) => (
                    <option key={expo.id} value={expo.id}>
                      {expo.title} ({expo.status})
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Titre de l&apos;œuvre *
                </label>
                <Input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Oscillateur Quantique Borealis"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Catégorie *
                </label>
                <Input
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Calculateur Analogique, Optique Immersive..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Date / Période historique ou prospective *
                </label>
                <Input
                  required
                  value={historicalPeriod}
                  onChange={(e) => setHistoricalPeriod(e.target.value)}
                  placeholder="Ex: Ère Holo-Spatialisée (v. 2058, fiction)"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  URL de l&apos;image *
                </label>
                <Input
                  required={!imageFile}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="/images/artifact-perceptron.svg ou https://..."
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">
                  Ou téléverser une image (Supabase Storage)
                </label>
                <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-violet-400/40 bg-violet-400/5 px-3.5 text-xs text-violet-200 hover:bg-violet-400/10">
                  <Upload className="h-4 w-4 shrink-0" />
                  <span className="truncate">
                    {imageFile
                      ? imageFile.name
                      : "Choisir PNG, JPEG, WebP ou AVIF (max 10 Mo)"}
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Description détaillée (future source pour le RAG) *
              </label>
              <Textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez l'œuvre, sa conception spéculative, son usage et ses caractéristiques..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">
                Informations complémentaires (JSONB)
              </label>
              <Textarea
                rows={4}
                value={metadataJson}
                onChange={(e) => setMetadataJson(e.target.value)}
                className="font-mono text-xs"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={pending}>
                <Plus className="h-4 w-4" />
                {pending
                  ? "Enregistrement..."
                  : editing
                    ? "Mettre à jour l'œuvre"
                    : "Ajouter l'œuvre"}
              </Button>
            </div>
          </>
        )}
      </form>

      {/* Liste des œuvres */}
      <div className="space-y-4">
        <h3 className="font-display text-lg font-semibold text-white">
          Œuvres conservées ({artifacts.length})
        </h3>

        {artifacts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            Aucune œuvre enregistrée pour le moment.
          </div>
        ) : (
          <div className="grid gap-4">
            {artifacts.map((artifact) => (
              <div
                key={artifact.id}
                className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 md:flex-row md:items-center"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={artifact.image_url}
                    alt={artifact.title}
                    className="h-20 w-24 shrink-0 rounded-xl border border-white/10 object-cover"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="violet">{artifact.category}</Badge>
                      <Badge variant="cyan">{artifact.historical_period}</Badge>
                    </div>
                    <h4 className="font-display text-base font-semibold text-white">
                      {artifact.title}
                    </h4>
                    <p className="text-xs text-cyan-300/80">
                      Exposition : {artifact.exhibition?.title}
                    </p>
                    <p className="line-clamp-2 max-w-2xl text-xs text-slate-400">
                      {artifact.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {artifact.exhibition?.status === "published" && (
                    <Link
                      href={`/artifacts/${artifact.id}`}
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-3 text-xs text-slate-200 hover:border-cyan-400/40"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Fiche
                    </Link>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => startEdit(artifact)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Modifier
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={pending}
                    onClick={() => handleDelete(artifact)}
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
    </div>
  );
}
