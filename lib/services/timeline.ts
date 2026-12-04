import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  Artifact,
  ExhibitionWithCounts,
  ExhibitionWorldNode,
  TimelineChapter,
  TimelineMilestone,
} from "@/types/museum";
import { isCorpusArtifactExternalId } from "@/lib/museum/corpus";
import { getCorpusDocumentsWithRealityLabels } from "./document-reality";
import { getPublishedExhibitions } from "./exhibitions";

function parseInnovations(raw: TimelineMilestone["innovations"]): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item)).filter(Boolean);
}

/**
 * Construit les chapitres du Voyage Guidé 2006–2046 exclusivement à partir des
 * données Supabase : jalons chronologiques, expositions publiées, œuvres et documents.
 */
export async function getGuidedTimelineChapters(): Promise<TimelineChapter[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();

  const [milestonesRes, exhibitions, artifactsRes, documentsRes] =
    await Promise.all([
      supabase
        .from("timeline_milestones")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("year_start", { ascending: true }),
      getPublishedExhibitions(),
      supabase
        .from("artifacts")
        .select("*, exhibitions!inner(status)")
        .eq("exhibitions.status", "published")
        .order("created_at", { ascending: true }),
      supabase.from("documents").select("*").order("created_at", { ascending: false }),
    ]);

  if (milestonesRes.error) {
    throw new Error(
      `Impossible de charger la chronologie : ${milestonesRes.error.message}`
    );
  }
  if (artifactsRes.error) {
    throw new Error(
      `Impossible de charger les œuvres chronologiques : ${artifactsRes.error.message}`
    );
  }
  if (documentsRes.error) {
    throw new Error(
      `Impossible de charger les documents chronologiques : ${documentsRes.error.message}`
    );
  }

  const milestones = milestonesRes.data ?? [];
  const allArtifacts: Artifact[] = (artifactsRes.data ?? [])
    .filter((row) => isCorpusArtifactExternalId(row.metadata?.corpus_external_id))
    .map((row) => {
      const { exhibitions: _ignored, ...artifact } = row;
      void _ignored;
      return artifact as Artifact;
    });
  const allDocuments = await getCorpusDocumentsWithRealityLabels(
    documentsRes.data ?? []
  );
  const publishedExpoIds = new Set(exhibitions.map((e) => e.id));

  return milestones.map((milestone) => {
    const matchingExhibitions: ExhibitionWithCounts[] = exhibitions.filter(
      (expo) =>
        expo.id === milestone.exhibition_id ||
        (expo.era_start <= milestone.year_end &&
          expo.era_end >= milestone.year_start)
    );

    const matchingExpoIds = new Set(matchingExhibitions.map((e) => e.id));
    const chapterArtifacts = allArtifacts.filter((a) =>
      matchingExpoIds.has(a.exhibition_id)
    );
    const chapterArtifactIds = new Set(chapterArtifacts.map((a) => a.id));

    const chapterDocuments = allDocuments.filter(
      (doc) =>
        (doc.exhibition_id &&
          publishedExpoIds.has(doc.exhibition_id) &&
          matchingExpoIds.has(doc.exhibition_id)) ||
        (doc.artifact_id && chapterArtifactIds.has(doc.artifact_id))
    );

    return {
      milestone,
      innovationsList: parseInnovations(milestone.innovations),
      exhibitions: matchingExhibitions,
      artifacts: chapterArtifacts,
      documents: chapterDocuments,
    };
  });
}

/**
 * Charge la carte interactive d'Exploration Libre : chaque exposition publiée
 * dans Supabase devient une salle/portail du monde avec ses œuvres et documents.
 */
export async function getExplorationWorldNodes(): Promise<
  ExhibitionWorldNode[]
> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const [exhibitions, artifactsRes, documentsRes] = await Promise.all([
    getPublishedExhibitions(),
    supabase
      .from("artifacts")
      .select("*, exhibitions!inner(status)")
      .eq("exhibitions.status", "published")
      .order("created_at", { ascending: true }),
    supabase.from("documents").select("*").order("created_at", { ascending: false }),
  ]);

  if (artifactsRes.error) {
    throw new Error(`Erreur œuvres exploration : ${artifactsRes.error.message}`);
  }
  if (documentsRes.error) {
    throw new Error(
      `Erreur documents exploration : ${documentsRes.error.message}`
    );
  }

  const allArtifacts: Artifact[] = (artifactsRes.data ?? [])
    .filter((row) => isCorpusArtifactExternalId(row.metadata?.corpus_external_id))
    .map((row) => {
      const { exhibitions: _ignored, ...artifact } = row;
      void _ignored;
      return artifact as Artifact;
    });
  const allDocuments = await getCorpusDocumentsWithRealityLabels(
    documentsRes.data ?? []
  );

  return exhibitions.map((expo) => {
    const expoArtifacts = allArtifacts.filter(
      (a) => a.exhibition_id === expo.id
    );
    const expoArtifactIds = new Set(expoArtifacts.map((a) => a.id));
    const expoDocuments = allDocuments.filter(
      (d) =>
        d.exhibition_id === expo.id ||
        (d.artifact_id !== null && expoArtifactIds.has(d.artifact_id))
    );

    return {
      ...expo,
      artifacts: expoArtifacts,
      documents: expoDocuments,
    };
  });
}
