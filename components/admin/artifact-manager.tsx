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
        className="space-y-5 border border-[#E5E5E5] bg-white p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E5E5] pb-4">
          <div>
            <h2 className="font-display text-2xl font-normal text-black">
              {editing ? `Modifier : ${editing.title}` : "Ajouter une œuvre"}
            </h2>
            <p className="text-xs text-[#5A5A5A]">
              Chaque œuvre est rattachée à une exposition dans{" "}
              <code className="font-mono text-[#007A7C]">public.artifacts</code>.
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
            className={`flex items-center gap-2 border px-4 py-3 text-xs ${
              feedback.type === "success"
                ? "border-[#007A7C]/35 bg-[#EEF7F7] text-[#005F61]"
                : "border-[#9B2226]/35 bg-[#FBEAEA] text-[#9B2226]"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
        )}

        {exhibitions.length === 0 ? (
          <div className="border border-[#C5A059] bg-[#FAF4E6] p-4 text-xs text-[#7A5610]">
            Créez d&apos;abord au moins une exposition avant d&apos;ajouter une
            œuvre.
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#333333]">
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
                <label className="text-xs font-medium text-[#333333]">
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
                <label className="text-xs font-medium text-[#333333]">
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
                <label className="text-xs font-medium text-[#333333]">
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
                <label className="text-xs font-medium text-[#333333]">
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
                <label className="text-xs font-medium text-[#333333]">
                  Ou téléverser une image (Supabase Storage)
                </label>
                <label className="flex h-10 cursor-pointer items-center gap-2 border border-dashed border-[#007A7C] bg-[#EEF7F7] px-3.5 text-xs text-[#005F61] hover:bg-[#E1F1F1]">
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
              <label className="text-xs font-medium text-[#333333]">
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
              <label className="text-xs font-medium text-[#333333]">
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
        <h3 className="font-display text-2xl font-normal text-black">
          Œuvres conservées ({artifacts.length})
        </h3>

        {artifacts.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-white p-8 text-center text-sm text-[#5A5A5A]">
            Aucune œuvre enregistrée pour le moment.
          </div>
        ) : (
          <div className="grid gap-4">
            {artifacts.map((artifact) => (
              <div
                key={artifact.id}
                className="flex flex-col justify-between gap-4 border border-[#E5E5E5] bg-white p-5 transition-colors hover:border-black md:flex-row md:items-center"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={artifact.image_url}
                    alt={artifact.title}
                    className="h-20 w-24 shrink-0 border border-[#E5E5E5] object-cover"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="violet">{artifact.category}</Badge>
                      <Badge variant="cyan">{artifact.historical_period}</Badge>
                    </div>
                    <h4 className="font-display text-lg font-medium text-black">
                      {artifact.title}
                    </h4>
                    <p className="text-xs font-medium text-[#007A7C]">
                      Exposition : {artifact.exhibition?.title}
                    </p>
                    <p className="line-clamp-2 max-w-2xl text-xs text-[#5A5A5A]">
                      {artifact.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {artifact.exhibition?.status === "published" && (
                    <Link
                      href={`/artifacts/${artifact.id}`}
                      className="font-louvre-label inline-flex h-8 items-center gap-1 rounded-full border border-[#C6C6C6] bg-white px-3.5 text-[11px] font-semibold text-[#1A1A1A] hover:border-black"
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
