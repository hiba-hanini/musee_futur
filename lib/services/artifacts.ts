import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  CORPUS_EXHIBITION_NAMES,
  isCorpusArtifactExternalId,
  isCorpusExhibitionName,
} from "@/lib/museum/corpus";
import { slugify } from "@/lib/utils";
import { getCorpusDocumentsWithRealityLabels } from "./document-reality";
import type {
  Artifact,
  ArtifactDetail,
  ArtifactInsert,
  ArtifactUpdate,
  ArtifactWithExhibition,
} from "@/types/museum";

export async function getPublishedArtifacts(limit = 12): Promise<ArtifactWithExhibition[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const { data: exhibitions, error: exhibitionsError } = await supabase
    .from("exhibitions")
    .select("id")
    .eq("status", "published")
    .in("title", [...CORPUS_EXHIBITION_NAMES]);

  if (exhibitionsError) {
    throw new Error(`Impossible de charger les expositions du corpus : ${exhibitionsError.message}`);
  }
  const exhibitionIds = (exhibitions ?? []).map(({ id }) => id);
  if (exhibitionIds.length === 0) return [];

  const { data, error } = await supabase
    .from("artifacts")
    .select("*, exhibitions!inner(id, title, slug, status, category)")
    .eq("exhibitions.status", "published")
    .in("exhibition_id", exhibitionIds)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Impossible de charger les œuvres : ${error.message}`);
  }

  return (data ?? [])
    .filter((row) => isCorpusArtifactExternalId(row.metadata?.corpus_external_id))
    .slice(0, limit)
    .map((row) => {
      const { exhibitions, ...artifact } = row;
      const exhibition =
        exhibitions as ArtifactWithExhibition["exhibition"];
      return {
        ...(artifact as Artifact),
        exhibition: {
          ...exhibition,
          slug: slugify(exhibition.title),
        },
      };
    });
}

export async function getPublishedArtifactById(
  id: string
): Promise<ArtifactDetail | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("artifacts")
    .select("*, exhibitions!inner(*)")
    .eq("id", id)
    .eq("exhibitions.status", "published")
    .maybeSingle();

  if (error) {
    throw new Error(`Erreur lors du chargement de l'œuvre : ${error.message}`);
  }
  if (
    !data ||
    !isCorpusExhibitionName(data.exhibitions.title) ||
    !isCorpusArtifactExternalId(data.metadata?.corpus_external_id)
  ) {
    return null;
  }

  const { data: docs, error: docsError } = await supabase
    .from("documents")
    .select("*")
    .eq("artifact_id", id)
    .order("created_at", { ascending: false });

  if (docsError) {
    throw new Error(`Erreur lors du chargement des documents : ${docsError.message}`);
  }

  const { exhibitions, ...artifact } = data;
  const exhibition = exhibitions as ArtifactDetail["exhibition"];
  return {
    ...(artifact as Artifact),
    exhibition: {
      ...exhibition,
      slug: slugify(exhibition.title),
    },
    documents: await getCorpusDocumentsWithRealityLabels(docs ?? []),
  };
}

export async function getPublishedArtifactNavigation(
  exhibitionId: string,
  artifactId: string
): Promise<{
  previous: Pick<Artifact, "id" | "title"> | null;
  next: Pick<Artifact, "id" | "title"> | null;
}> {
  if (!isSupabaseConfigured()) return { previous: null, next: null };

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("artifacts")
    .select("id, title, metadata")
    .eq("exhibition_id", exhibitionId)
    .order("created_at", { ascending: true })
    .order("id", { ascending: true });

  if (error) {
    throw new Error(`Impossible de charger le parcours des œuvres : ${error.message}`);
  }

  const artifacts = (data ?? []).filter((artifact) =>
    isCorpusArtifactExternalId(artifact.metadata?.corpus_external_id)
  );
  const currentIndex = artifacts.findIndex(({ id }) => id === artifactId);
  if (currentIndex < 0) return { previous: null, next: null };

  const previous = artifacts[currentIndex - 1];
  const next = artifacts[currentIndex + 1];
  return {
    previous: previous ? { id: previous.id, title: previous.title } : null,
    next: next ? { id: next.id, title: next.title } : null,
  };
}

export async function getAdminArtifacts(): Promise<ArtifactWithExhibition[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("artifacts")
    .select("*, exhibitions!inner(id, title, slug, status, category)")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Impossible de charger les œuvres admin : ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const { exhibitions, ...artifact } = row;
    return {
      ...(artifact as Artifact),
      exhibition: exhibitions as ArtifactWithExhibition["exhibition"],
    };
  });
}

export async function createArtifact(input: ArtifactInsert): Promise<Artifact> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("artifacts")
    .insert(input)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Impossible de créer l'œuvre : ${error.message}`);
  }
  return data;
}

export async function updateArtifact(
  id: string,
  input: ArtifactUpdate
): Promise<Artifact> {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("artifacts")
    .update(input)
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw new Error(`Impossible de mettre à jour l'œuvre : ${error.message}`);
  }
  return data;
}

export async function deleteArtifact(id: string): Promise<void> {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.from("artifacts").delete().eq("id", id);

  if (error) {
    throw new Error(`Impossible de supprimer l'œuvre : ${error.message}`);
  }
}
