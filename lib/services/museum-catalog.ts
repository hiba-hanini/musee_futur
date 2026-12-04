import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import {
  getCorpusExhibitionOrder,
  isCorpusArtifactExternalId,
  isCorpusExhibitionName,
} from "@/lib/museum/corpus";
import { slugify } from "@/lib/utils";
import { getCorpusDocumentsWithRealityLabels } from "./document-reality";
import type { Artifact, Exhibition } from "@/types/museum";

export interface MuseumHomeGallery extends Pick<
  Exhibition,
  | "id"
  | "title"
  | "slug"
  | "description"
  | "cover_image_url"
  | "category"
  | "status"
  | "era_start"
  | "era_end"
  | "zone_code"
> {
  artifacts: Pick<Artifact, "id" | "title" | "image_url" | "historical_period">[];
}

export async function getMuseumHomeGalleries(): Promise<MuseumHomeGallery[]> {
  const supabase = createServiceRoleSupabaseClient();
  const [exhibitionsResult, artifactsResult, documentsResult] = await Promise.all([
    supabase
      .from("exhibitions")
      .select(
        "id, title, slug, description, cover_image_url, category, status, era_start, era_end, zone_code"
      )
      .order("era_start", { ascending: true })
      .order("title", { ascending: true }),
    supabase
      .from("artifacts")
      .select("id, title, image_url, historical_period, exhibition_id, metadata")
      .order("created_at", { ascending: true }),
    supabase.from("documents").select("*"),
  ]);

  if (exhibitionsResult.error) {
    throw new Error(`Impossible de charger les galeries : ${exhibitionsResult.error.message}`);
  }
  if (artifactsResult.error) {
    throw new Error(`Impossible de charger les artefacts : ${artifactsResult.error.message}`);
  }
  if (documentsResult.error) {
    throw new Error(`Impossible de charger les documents : ${documentsResult.error.message}`);
  }

  const artifacts = (artifactsResult.data ?? []).filter((artifact) =>
    isCorpusArtifactExternalId(artifact.metadata?.corpus_external_id)
  );
  const documents = await getCorpusDocumentsWithRealityLabels(
    documentsResult.data ?? []
  );

  return (exhibitionsResult.data ?? [])
    .filter((exhibition) => {
      if (exhibition.status !== "published" || !isCorpusExhibitionName(exhibition.title)) {
        return false;
      }

      const exhibitionArtifactIds = new Set(
        artifacts
          .filter((artifact) => artifact.exhibition_id === exhibition.id)
          .map(({ id }) => id)
      );
      return (
        exhibitionArtifactIds.size > 0 ||
        documents.some(
          (document) =>
            document.exhibition_id === exhibition.id ||
            (document.artifact_id !== null &&
              exhibitionArtifactIds.has(document.artifact_id))
        )
      );
    })
    .sort(
      (left, right) =>
        getCorpusExhibitionOrder(left.title) -
        getCorpusExhibitionOrder(right.title)
    )
    .map((exhibition) => ({
      ...exhibition,
      slug: slugify(exhibition.title),
      artifacts: artifacts
        .filter((artifact) => artifact.exhibition_id === exhibition.id)
        .slice(0, 3),
    }));
}
