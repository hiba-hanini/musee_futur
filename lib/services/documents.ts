import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type {
  MuseumDocument,
  MuseumDocumentInsert,
  MuseumDocumentWithRelations,
} from "@/types/museum";
import { deleteStorageObjectByUrl, DOCUMENTS_BUCKET } from "./storage";
import { MUSEUM_INVENTORY_ID } from "@/lib/museum/catalog";

/**
 * Vérifie côté serveur la cohérence entre exhibition_id et artifact_id :
 * - au moins l'un des deux doit être défini ;
 * - si les deux sont définis, l'œuvre doit appartenir à l'exposition sélectionnée.
 */
export async function validateDocumentAssociationCoherence(
  exhibitionId: string | null,
  artifactId: string | null
): Promise<{ exhibition_id: string | null; artifact_id: string | null }> {
  if (!exhibitionId && !artifactId) {
    throw new Error(
      "Association requise : liez le document à une exposition, à une œuvre, ou aux deux."
    );
  }

  const supabase = await createServerSupabaseClient();

  if (exhibitionId) {
    const { data: expo, error: expoError } = await supabase
      .from("exhibitions")
      .select("id")
      .eq("id", exhibitionId)
      .maybeSingle();

    if (expoError || !expo) {
      throw new Error("L'exposition sélectionnée est introuvable.");
    }
  }

  if (artifactId) {
    const { data: artifact, error: artifactError } = await supabase
      .from("artifacts")
      .select("id, exhibition_id")
      .eq("id", artifactId)
      .maybeSingle();

    if (artifactError || !artifact) {
      throw new Error("L'œuvre sélectionnée est introuvable.");
    }

    if (exhibitionId && artifact.exhibition_id !== exhibitionId) {
      throw new Error(
        "Incohérence d'association : l'œuvre sélectionnée n'appartient pas à l'exposition choisie."
      );
    }
  }

  return {
    exhibition_id: exhibitionId,
    artifact_id: artifactId,
  };
}

export async function getAdminDocuments(): Promise<MuseumDocumentWithRelations[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("documents")
    .select(
      "*, exhibitions(id, title, slug), artifacts(id, title, exhibition_id)"
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Impossible de charger les documents : ${error.message}`);
  }

  return (data ?? []).map((row) => {
    const { exhibitions, artifacts, ...doc } = row;
    return {
      ...(doc as MuseumDocument),
      exhibition: exhibitions as MuseumDocumentWithRelations["exhibition"],
      artifact: artifacts as MuseumDocumentWithRelations["artifact"],
    };
  });
}

export async function createDocumentRecord(
  input: MuseumDocumentInsert
): Promise<MuseumDocument> {
  await validateDocumentAssociationCoherence(
    input.exhibition_id ?? null,
    input.artifact_id ?? null
  );

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("documents")
    .insert({
      ...input,
      processing_status: input.processing_status ?? "uploaded",
    })
    .select("*")
    .single();

  if (error) {
    throw new Error(`Impossible d'enregistrer le document : ${error.message}`);
  }
  return data;
}

export async function deleteDocumentRecord(id: string): Promise<void> {
  const supabase = await createServerSupabaseClient();

  const { data: existing, error: fetchError } = await supabase
    .from("documents")
    .select("id, file_url")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw new Error(`Erreur lors de la recherche du document : ${fetchError.message}`);
  }
  if (!existing) {
    throw new Error("Document introuvable.");
  }

  const { error: deleteError } = await supabase
    .from("documents")
    .delete()
    .eq("id", id);

  if (deleteError) {
    throw new Error(`Impossible de supprimer le document : ${deleteError.message}`);
  }

  await deleteStorageObjectByUrl(existing.file_url, DOCUMENTS_BUCKET);
}

export async function getMuseumStats() {
  if (!isSupabaseConfigured()) {
    return {
      publishedExhibitions: 0,
      totalExhibitions: 0,
      totalArtifacts: 0,
      totalDocuments: 0,
    };
  }

  const supabase = await createServerSupabaseClient();
  const [publishedExpos, allExpos, artifacts, docs] = await Promise.all([
    supabase
      .from("exhibitions")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase.from("exhibitions").select("id", { count: "exact", head: true }),
    supabase.from("artifacts").select("id", { count: "exact", head: true }),
    supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .neq("id", MUSEUM_INVENTORY_ID),
  ]);

  return {
    publishedExhibitions: publishedExpos.count ?? 0,
    totalExhibitions: allExpos.count ?? 0,
    totalArtifacts: artifacts.count ?? 0,
    totalDocuments: docs.count ?? 0,
  };
}
