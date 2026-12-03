"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  createExhibitionAction,
  deleteExhibitionAction,
  toggleExhibitionStatusAction,
  updateExhibitionAction,
} from "@/app/admin/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/fields";
import { formatDateFr, slugify } from "@/lib/utils";
import { MUSEUM_ZONES } from "@/lib/services/validators";
import type { ExhibitionStatus, ExhibitionWithCounts } from "@/types/museum";

interface ExhibitionManagerProps {
  exhibitions: ExhibitionWithCounts[];
}

const statusBadges: Record<
  ExhibitionStatus,
  { label: string; variant: "emerald" | "amber" | "slate" }
> = {
  published: { label: "Publiée", variant: "emerald" },
  draft: { label: "Brouillon", variant: "amber" },
  archived: { label: "Archivée", variant: "slate" },
};

export function ExhibitionManager({ exhibitions }: ExhibitionManagerProps) {
  const router = useRouter();
  const [editing, setEditing] = React.useState<ExhibitionWithCounts | null>(
    null
  );
  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [status, setStatus] = React.useState<ExhibitionStatus>("published");
  const [coverImageUrl, setCoverImageUrl] = React.useState("/images/expo-ia.svg");
  const [description, setDescription] = React.useState("");
  const [eraStart, setEraStart] = React.useState(2026);
  const [eraEnd, setEraEnd] = React.useState(2035);
  const [zoneCode, setZoneCode] = React.useState<string>("AI LAB");
  const [isSpeculative, setIsSpeculative] = React.useState(true);
  const [mapX, setMapX] = React.useState(50);
  const [mapY, setMapY] = React.useState(50);
  const [coverFile, setCoverFile] = React.useState<File | null>(null);
  const [pending, setPending] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  function resetForm() {
    setEditing(null);
    setTitle("");
    setSlug("");
    setCategory("");
    setStatus("published");
    setCoverImageUrl("/images/expo-ia.svg");
    setDescription("");
    setEraStart(2026);
    setEraEnd(2035);
    setZoneCode("AI LAB");
    setIsSpeculative(true);
    setMapX(50);
    setMapY(50);
    setCoverFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function startEdit(expo: ExhibitionWithCounts) {
    setEditing(expo);
    setTitle(expo.title);
    setSlug(expo.slug);
    setCategory(expo.category);
    setStatus(expo.status);
    setCoverImageUrl(expo.cover_image_url);
    setDescription(expo.description);
    setEraStart(expo.era_start);
    setEraEnd(expo.era_end);
    setZoneCode(expo.zone_code);
    setIsSpeculative(expo.is_speculative);
    setMapX(expo.map_x);
    setMapY(expo.map_y);
    setCoverFile(null);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);

    const formData = new FormData();
    formData.set("title", title);
    formData.set("slug", slug);
    formData.set("category", category);
    formData.set("status", status);
    formData.set("cover_image_url", coverImageUrl);
    formData.set("description", description);
    formData.set("era_start", String(eraStart));
    formData.set("era_end", String(eraEnd));
    formData.set("zone_code", zoneCode);
    formData.set("is_speculative", String(isSpeculative));
    formData.set("map_x", String(mapX));
    formData.set("map_y", String(mapY));
    if (coverFile) {
      formData.set("cover_image_file", coverFile);
    }

    const res = editing
      ? await updateExhibitionAction(editing.id, formData)
      : await createExhibitionAction(formData);

    setPending(false);
    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error ?? "Échec de l'enregistrement.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message: editing
        ? "Exposition mise à jour avec succès."
        : "Nouvelle exposition créée dans Supabase.",
    });
    resetForm();
    router.refresh();
  }

  async function handleToggleStatus(expo: ExhibitionWithCounts) {
    setPending(true);
    setFeedback(null);
    const nextStatus: ExhibitionStatus =
      expo.status === "published" ? "draft" : "published";
    const res = await toggleExhibitionStatusAction(expo.id, nextStatus);
    setPending(false);
    if (!res.success) {
      setFeedback({ type: "error", message: res.error ?? "Erreur statut." });
      return;
    }
    setFeedback({
      type: "success",
      message:
        nextStatus === "published"
          ? `Exposition « ${expo.title} » publiée.`
          : `Exposition « ${expo.title} » repassée en brouillon.`,
    });
    router.refresh();
  }

  async function handleDelete(expo: ExhibitionWithCounts) {
    if (
      !window.confirm(
        `Supprimer l'exposition « ${expo.title} » ainsi que ses œuvres associées ?`
      )
    ) {
      return;
    }
    setPending(true);
    setFeedback(null);
    const res = await deleteExhibitionAction(expo.id);
    setPending(false);
    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.error ?? "Erreur lors de la suppression.",
      });
      return;
    }
    if (editing?.id === expo.id) resetForm();
    setFeedback({
      type: "success",
      message: `Exposition « ${expo.title} » supprimée.`,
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
              {editing
                ? `Modifier : ${editing.title}`
                : "Créer une nouvelle exposition"}
            </h2>
            <p className="text-xs text-[#5A5A5A]">
              Enregistrement direct dans la table{" "}
              <code className="font-mono text-[#007A7C]">public.exhibitions</code>.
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

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Titre de l&apos;exposition *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!editing) {
                  setSlug(slugify(e.target.value));
                }
              }}
              placeholder="Ex: Architectures de la conscience"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Slug URL (auto-généré si vide)
            </label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="architectures-de-la-conscience"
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
              placeholder="Intelligence Artificielle, Aérospatial..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Statut de publication
            </label>
            <Select
              value={status}
              onChange={(e) => setStatus(e.target.value as ExhibitionStatus)}
            >
              <option value="draft">Brouillon (privée)</option>
              <option value="published">Publiée (visible publiquement)</option>
              <option value="archived">Archivée</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              URL de l&apos;image de couverture *
            </label>
            <Input
              required={!coverFile}
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="/images/expo-ia.svg ou https://..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Ou téléverser une couverture (Supabase Storage)
            </label>
            <label className="flex h-10 cursor-pointer items-center gap-2 border border-dashed border-[#007A7C] bg-[#EEF7F7] px-3.5 text-xs text-[#005F61] hover:bg-[#E1F1F1]">
              <Upload className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {coverFile
                  ? coverFile.name
                  : "Choisir PNG, JPEG, WebP ou AVIF (max 10 Mo)"}
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                className="hidden"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
              />
            </label>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Zone d&apos;Exploration Libre
            </label>
            <Select
              value={zoneCode}
              onChange={(e) => setZoneCode(e.target.value)}
            >
              {MUSEUM_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Année début (2006–2046)
            </label>
            <Input
              type="number"
              min={2006}
              max={2046}
              value={eraStart}
              onChange={(e) => setEraStart(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Année fin (2006–2046)
            </label>
            <Input
              type="number"
              min={2006}
              max={2046}
              value={eraEnd}
              onChange={(e) => setEraEnd(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Nature du contenu
            </label>
            <Select
              value={String(isSpeculative)}
              onChange={(e) => setIsSpeculative(e.target.value === "true")}
            >
              <option value="false">Fait historique documenté</option>
              <option value="true">Scénario spéculatif / vision future</option>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Position carte X (5–95%)
            </label>
            <Input
              type="number"
              min={5}
              max={95}
              value={mapX}
              onChange={(e) => setMapX(Number(e.target.value))}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-[#333333]">
              Position carte Y (5–95%)
            </label>
            <Input
              type="number"
              min={5}
              max={95}
              value={mapY}
              onChange={(e) => setMapY(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[#333333]">
            Description curatoriale *
          </label>
          <Textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez la thématique, le contexte prospectif et les axes de l'exposition..."
          />
        </div>

        <div className="flex justify-end gap-3">
          <Button type="submit" disabled={pending}>
            <Plus className="h-4 w-4" />
            {pending
              ? "Enregistrement..."
              : editing
                ? "Enregistrer les modifications"
                : "Créer l'exposition"}
          </Button>
        </div>
      </form>

      {/* Liste des expositions */}
      <div className="space-y-4">
        <h3 className="font-display text-2xl font-normal text-black">
          Expositions enregistrées ({exhibitions.length})
        </h3>

        {exhibitions.length === 0 ? (
          <div className="border border-[#E5E5E5] bg-white p-8 text-center text-sm text-[#5A5A5A]">
            Aucune exposition dans la base pour le moment.
          </div>
        ) : (
          <div className="grid gap-4">
            {exhibitions.map((expo) => {
              const statusInfo = statusBadges[expo.status];
              return (
                <div
                  key={expo.id}
                  className="flex flex-col justify-between gap-4 border border-[#E5E5E5] bg-white p-5 transition-colors hover:border-black md:flex-row md:items-center"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={expo.cover_image_url}
                      alt={expo.title}
                      className="h-20 w-28 shrink-0 border border-[#E5E5E5] object-cover"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusInfo.variant}>
                          {statusInfo.label}
                        </Badge>
                        <Badge variant="cyan">{expo.category}</Badge>
                        <span className="font-mono text-[11px] text-[#5A5A5A]">
                          {expo.artifact_count} œuvre
                          {expo.artifact_count > 1 ? "s" : ""} •{" "}
                          {expo.document_count} doc
                          {expo.document_count > 1 ? "s" : ""}
                        </span>
                      </div>
                      <h4 className="font-display text-lg font-medium text-black">
                        {expo.title}
                      </h4>
                      <p className="line-clamp-2 max-w-2xl text-xs text-[#5A5A5A]">
                        {expo.description}
                      </p>
                      <p className="font-mono text-[11px] text-[#707070]">
                        /{expo.slug} • Créée le {formatDateFr(expo.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {expo.status === "published" && (
                      <Link
                        href={`/exhibitions/${expo.slug}`}
                        className="font-louvre-label inline-flex h-8 items-center gap-1 rounded-full border border-[#C6C6C6] bg-white px-3.5 text-[11px] font-semibold text-[#1A1A1A] hover:border-black"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Voir
                      </Link>
                    )}
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={pending}
                      onClick={() => handleToggleStatus(expo)}
                    >
                      {expo.status === "published" ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Dépublier
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Publier
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pending}
                      onClick={() => startEdit(expo)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Modifier
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={pending}
                      onClick={() => handleDelete(expo)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Supprimer
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
