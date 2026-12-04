import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { slugify } from "@/lib/utils";
import {
  isCorpusArtifactExternalId,
  getCorpusExhibitionOrder,
  isCorpusExhibitionName,
} from "@/lib/museum/corpus";
import { getCorpusDocumentsWithRealityLabels } from "./document-reality";
import type {
  Exhibition,
  ExhibitionDetail,
  ExhibitionInsert,
  ExhibitionStatus,
  ExhibitionUpdate,
  ExhibitionWithCounts,
} from "@/types/museum";

export interface ExhibitionFilterOptions {
  query?: string;
  category?: string;
}

export async function getPublishedExhibitions(
  filters: ExhibitionFilterOptions = {}
): Promise<ExhibitionWithCounts[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  let dbQuery = supabase
    .from("exhibitions")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (filters.category && filters.category !== "all") {
    dbQuery = dbQuery.eq("category", filters.category);
  }

  if (filters.query && filters.query.trim().length > 0) {
    dbQuery = dbQuery.ilike("title", `%${filters.query.trim()}%`);
  }

  const { data, error } = await dbQuery;
  if (error) {
    throw new Error(`Impossible de charger les expositions : ${error.message}`);
  }

  const corpusExhibitions = (data ?? []).filter((exhibition) =>
    isCorpusExhibitionName(exhibition.title)
  );
  if (corpusExhibitions.length === 0) return [];

  const exhibitionIds = corpusExhibitions.map(({ id }) => id);
  const [artifactsResult, documentsResult] = await Promise.all([
    supabase
      .from("artifacts")
      .select("id, exhibition_id, metadata")
      .in("exhibition_id", exhibitionIds),
    supabase.from("documents").select("*"),
  ]);
  if (artifactsResult.error) {
    throw new Error(`Impossible de vérifier les œuvres du corpus : ${artifactsResult.error.message}`);
  }
  if (documentsResult.error) {
    throw new Error(`Impossible de vérifier les archives du corpus : ${documentsResult.error.message}`);
  }

  const corpusArtifacts = (artifactsResult.data ?? []).filter((artifact) =>
    isCorpusArtifactExternalId(artifact.metadata?.corpus_external_id)
  );
  const corpusDocuments = await getCorpusDocumentsWithRealityLabels(
    documentsResult.data ?? []
  );

  return corpusExhibitions
    .map((exhibition) => {
      const artifacts = corpusArtifacts.filter(
        (artifact) => artifact.exhibition_id === exhibition.id
      );
      const artifactIds = new Set(artifacts.map(({ id }) => id));
      const documents = corpusDocuments.filter(
        (document) =>
          document.exhibition_id === exhibition.id ||
          (document.artifact_id !== null && artifactIds.has(document.artifact_id))
      );
      return {
        ...exhibition,
        slug: slugify(exhibition.title),
        artifact_count: artifacts.length,
        document_count: documents.length,
      };
    })
    .filter(
      (exhibition) =>
        exhibition.artifact_count > 0 || exhibition.document_count > 0
    )
    .sort(
      (left, right) =>
        getCorpusExhibitionOrder(left.title) -
        getCorpusExhibitionOrder(right.title)
    );
}

export async function getPublishedExhibitionCategories(): Promise<string[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("exhibitions")
    .select("title, category, artifacts(count), documents(count)")
    .eq("status", "published")
    .order("category", { ascending: true });

  if (error) {
    throw new Error(`Impossible de charger les catégories : ${error.message}`);
  }

  const unique = new Set(
    (data ?? [])
      .filter((item) => isCorpusExhibitionName(item.title))
      .map((item) => item.category)
  );
  return Array.from(unique);
}

export async function getPublishedExhibitionBySlug(
  slug: string
): Promise<ExhibitionDetail | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createServerSupabaseClient();
  const { data: publishedExhibitions, error } = await supabase
    .from("exhibitions")
    .select("*")
    .eq("status", "published");

  if (error) {
    throw new Error(`Erreur lors du chargement de l'exposition : ${error.message}`);
  }
  const normalizedSlug = slugify(slug);
  const exhibition = (publishedExhibitions ?? []).find(
    (candidate) =>
      isCorpusExhibitionName(candidate.title) &&
      (candidate.slug === slug ||
        slugify(candidate.slug) === normalizedSlug ||
        slugify(candidate.title) === normalizedSlug)
  );
  if (!exhibition) return null;

  const [artifactsRes, directDocsRes] = await Promise.all([
    supabase
      .from("artifacts")
      .select("*")
      .eq("exhibition_id", exhibition.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("documents")
      .select("*")
      .eq("exhibition_id", exhibition.id)
      .order("created_at", { ascending: false }),
  ]);

  if (artifactsRes.error) {
    throw new Error(`Erreur œuvres : ${artifactsRes.error.message}`);
  }
  if (directDocsRes.error) {
    throw new Error(`Erreur documents : ${directDocsRes.error.message}`);
  }

  const artifacts = (artifactsRes.data ?? []).filter((artifact) =>
    isCorpusArtifactExternalId(artifact.metadata?.corpus_external_id)
  );
  const artifactIds = artifacts.map((a) => a.id);

  let artifactDocs = directDocsRes.data ?? [];
  if (artifactIds.length > 0) {
    const { data: linkedArtifactDocs, error: linkedError } = await supabase
      .from("documents")
      .select("*")
      .in("artifact_id", artifactIds)
      .order("created_at", { ascending: false });

    if (linkedError) {
      throw new Error(`Erreur documents liés : ${linkedError.message}`);
    }

    const seen = new Set(artifactDocs.map((d) => d.id));
    for (const doc of linkedArtifactDocs ?? []) {
      if (!seen.has(doc.id)) {
        artifactDocs = [...artifactDocs, doc];
      }
    }
  }

  if (artifacts.length === 0 && artifactDocs.length === 0) return null;
  const labeledDocuments =
    await getCorpusDocumentsWithRealityLabels(artifactDocs);

  return {
    ...exhibition,
    slug: slugify(exhibition.title),
    artifacts,
    documents: labeledDocuments,
  };
}

export async function getAdminExhibitions(): Promise<ExhibitionWithCounts[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("exhibitions")
    .select("*, artifacts(count), documents(count)")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Impossible de charger les expositions admin : ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const artifactsCount = Array.isArray(row.artifacts)
      ? (row.artifacts[0]?.count ?? 0)
      : 0;
    const documentsCount = Array.isArray(row.documents)
      ? (row.documents[0]?.count ?? 0)
      : 0;
    return {
      id: row.id,
      title: row.title,
      slug: row.slug,
      description: row.description,
      cover_image_url: row.cover_image_url,
      category: row.category,
      status: row.status,
      era_start: row.era_start,
      era_end: row.era_end,
      zone_code: row.zone_code,
      is_speculative: row.is_speculative,
      map_x: row.map_x,
      map_y: row.map_y,
      created_at: row.created_at,
      updated_at: row.updated_at,
      artifact_count: artifactsCount,
      document_count: documentsCount,
    };
  });
}

export async function generateUniqueExhibitionSlug(
  titleOrSlug: string,
  excludeId?: string
): Promise<string> {
  const baseSlug = slugify(titleOrSlug) || `exposition-${Date.now()}`;
  const supabase = await createServerSupabaseClient();

  let candidate = baseSlug;
  let suffix = 2;

  while (true) {
    let query = supabase
      .from("exhibitions")
      .select("id")
      .eq("slug", candidate);
    if (excludeId) {
      query = query.neq("id", excludeId);
    }
    const { data } = await query.maybeSingle();
    if (!data) {
      return candidate;
    }
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
}

export async function createExhibition(
  input: Omit<ExhibitionInsert, "slug"> & { slug?: string }
): Promise<Exhibition> {
  const supabase = await createServerSupabaseClient();
  const slug = await generateUniqueExhibitionSlug(input.slug || input.title);

  const { data, error } = await supabase
    .from("exhibitions")
    .insert({
      title: input.title,
      slug,
      description: input.description,
      cover_image_url: input.cover_image_url,
      category: input.category,
      status: input.status ?? "draft",
      era_start: input.era_start ?? 2026,
      era_end: input.era_end ?? 2030,
      zone_code: input.zone_code ?? "AI LAB",
      is_speculative: input.is_speculative ?? true,
      map_x: input.map_x ?? 50,
      map_y: input.map_y ?? 50,
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Impossible de créer l'exposition : ${error.message}`);
  }
  return data;
}

export async function updateExhibition(
  id: string,
  input: ExhibitionUpdate
): Promise<Exhibition> {
  const supabase = await createServerSupabaseClient();

  const payload: ExhibitionUpdate = { ...input };
  if (input.slug) {
    payload.slug = await generateUniqueExhibitionSlug(input.slug, id);
  } else if (input.title && input.slug === "") {
    payload.slug = await generateUniqueExhibitionSlug(input.title, id);
  }

  const { data, error } = await supabase
    .from("exhibitions")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Impossible de mettre à jour l'exposition : ${error.message}`);
  }
  return data;
}

export async function updateExhibitionStatus(
  id: string,
  status: ExhibitionStatus
): Promise<Exhibition> {
  return updateExhibition(id, { status });
}

export async function deleteExhibition(id: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("exhibitions").delete().eq("id", id);

  if (error) {
    throw new Error(`Impossible de supprimer l'exposition : ${error.message}`);
  }
}
