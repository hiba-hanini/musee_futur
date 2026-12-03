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
        className="glass-panel rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              {editing
                ? `Modifier : ${editing.title}`
                : "Créer une nouvelle exposition"}
            </h2>
            <p className="text-xs text-slate-400">
              Enregistrement direct dans la table{" "}
              <code className="font-mono text-cyan-300">public.exhibitions</code>.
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

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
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
            <label className="text-xs font-medium text-slate-300">
              Slug URL (auto-généré si vide)
            </label>
            <Input
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="architectures-de-la-conscience"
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
              placeholder="Intelligence Artificielle, Aérospatial..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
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
            <label className="text-xs font-medium text-slate-300">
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
            <label className="text-xs font-medium text-slate-300">
              Ou téléverser une couverture (Supabase Storage)
            </label>
            <label className="flex h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-cyan-400/40 bg-cyan-400/5 px-3.5 text-xs text-cyan-200 hover:bg-cyan-400/10">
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

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">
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
        <h3 className="font-display text-lg font-semibold text-white">
          Expositions enregistrées ({exhibitions.length})
        </h3>

        {exhibitions.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-slate-400">
            Aucune exposition dans la base pour le moment.
          </div>
        ) : (
          <div className="grid gap-4">
            {exhibitions.map((expo) => {
              const statusInfo = statusBadges[expo.status];
              return (
                <div
                  key={expo.id}
                  className="glass-panel flex flex-col justify-between gap-4 rounded-2xl p-5 md:flex-row md:items-center"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={expo.cover_image_url}
                      alt={expo.title}
                      className="h-20 w-28 shrink-0 rounded-xl border border-white/10 object-cover"
                    />
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant={statusInfo.variant}>
                          {statusInfo.label}
                        </Badge>
                        <Badge variant="cyan">{expo.category}</Badge>
                        <span className="font-mono text-[11px] text-slate-400">
                          {expo.artifact_count} œuvre
                          {expo.artifact_count > 1 ? "s" : ""} •{" "}
                          {expo.document_count} doc
                          {expo.document_count > 1 ? "s" : ""}
                        </span>
                      </div>
                      <h4 className="font-display text-base font-semibold text-white">
                        {expo.title}
                      </h4>
                      <p className="line-clamp-2 max-w-2xl text-xs text-slate-400">
                        {expo.description}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500">
                        /{expo.slug} • Créée le {formatDateFr(expo.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {expo.status === "published" && (
                      <Link
                        href={`/exhibitions/${expo.slug}`}
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/12 bg-white/5 px-3 text-xs text-slate-200 hover:border-cyan-400/40"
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
