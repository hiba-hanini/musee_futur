"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAdminSession } from "@/lib/supabase/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  createExhibition,
  deleteExhibition,
  updateExhibition,
  updateExhibitionStatus,
} from "@/lib/services/exhibitions";
import {
  createArtifact,
  deleteArtifact,
  updateArtifact,
} from "@/lib/services/artifacts";
import { deleteDocumentRecord } from "@/lib/services/documents";
import { uploadMuseumImage } from "@/lib/services/storage";
import {
  artifactSchema,
  exhibitionSchema,
  parseMetadataJson,
} from "@/lib/services/validators";
import { ingestDocumentToStorage } from "@/lib/document-processing/pipeline";
import { generateChunkEmbeddings } from "@/lib/rag";
import { runAnalysisAgent } from "@/lib/rag/agents";
import type { ActionResult, ExhibitionStatus } from "@/types/museum";

function revalidateMuseumRoutes(slug?: string, artifactId?: string) {
  revalidatePath("/");
  revalidatePath("/guided");
  revalidatePath("/explore");
  revalidatePath("/timeline");
  revalidatePath("/exhibitions");
  revalidatePath("/admin");
  if (slug) {
    revalidatePath(`/exhibitions/${slug}`);
  }
  if (artifactId) {
    revalidatePath(`/artifacts/${artifactId}`);
  }
}

export async function signOutAdminAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function createExhibitionAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await assertAdminSession();

    const imageFile = formData.get("cover_image_file");
    let coverImageUrl = String(formData.get("cover_image_url") ?? "").trim();

    if (imageFile instanceof File && imageFile.size > 0) {
      coverImageUrl = await uploadMuseumImage(imageFile, "exhibitions");
    }

    const parsed = exhibitionSchema.parse({
      title: formData.get("title"),
      slug: formData.get("slug") ?? "",
      description: formData.get("description"),
      cover_image_url: coverImageUrl,
      category: formData.get("category"),
      status: formData.get("status") ?? "draft",
      era_start: formData.get("era_start") ?? 2026,
      era_end: formData.get("era_end") ?? 2030,
      zone_code: formData.get("zone_code") ?? "AI LAB",
      is_speculative: formData.get("is_speculative") === "true",
      map_x: formData.get("map_x") ?? 50,
      map_y: formData.get("map_y") ?? 50,
    });

    const created = await createExhibition({
      title: parsed.title,
      slug: parsed.slug || undefined,
      description: parsed.description,
      cover_image_url: parsed.cover_image_url,
      category: parsed.category,
      status: parsed.status,
      era_start: parsed.era_start,
      era_end: parsed.era_end,
      zone_code: parsed.zone_code,
      is_speculative: parsed.is_speculative,
      map_x: parsed.map_x,
      map_y: parsed.map_y,
    });

    revalidateMuseumRoutes(created.slug);
    return { success: true, data: created };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de la création de l'exposition.",
    };
  }
}

export async function updateExhibitionAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    await assertAdminSession();

    const imageFile = formData.get("cover_image_file");
    let coverImageUrl = String(formData.get("cover_image_url") ?? "").trim();

    if (imageFile instanceof File && imageFile.size > 0) {
      coverImageUrl = await uploadMuseumImage(imageFile, "exhibitions");
    }

    const parsed = exhibitionSchema.parse({
      title: formData.get("title"),
      slug: formData.get("slug") ?? "",
      description: formData.get("description"),
      cover_image_url: coverImageUrl,
      category: formData.get("category"),
      status: formData.get("status") ?? "draft",
      era_start: formData.get("era_start") ?? 2026,
      era_end: formData.get("era_end") ?? 2030,
      zone_code: formData.get("zone_code") ?? "AI LAB",
      is_speculative: formData.get("is_speculative") === "true",
      map_x: formData.get("map_x") ?? 50,
      map_y: formData.get("map_y") ?? 50,
    });

    const updated = await updateExhibition(id, {
      title: parsed.title,
      slug: parsed.slug || undefined,
      description: parsed.description,
      cover_image_url: parsed.cover_image_url,
      category: parsed.category,
      status: parsed.status,
      era_start: parsed.era_start,
      era_end: parsed.era_end,
      zone_code: parsed.zone_code,
      is_speculative: parsed.is_speculative,
      map_x: parsed.map_x,
      map_y: parsed.map_y,
    });

    revalidateMuseumRoutes(updated.slug);
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de la modification de l'exposition.",
    };
  }
}

export async function toggleExhibitionStatusAction(
  id: string,
  status: ExhibitionStatus
): Promise<ActionResult> {
  try {
    await assertAdminSession();
    const updated = await updateExhibitionStatus(id, status);
    revalidateMuseumRoutes(updated.slug);
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible de modifier le statut de l'exposition.",
    };
  }
}

export async function deleteExhibitionAction(id: string): Promise<ActionResult> {
  try {
    await assertAdminSession();
    await deleteExhibition(id);
    revalidateMuseumRoutes();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression de l'exposition.",
    };
  }
}

export async function createArtifactAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await assertAdminSession();

    const imageFile = formData.get("image_file");
    let imageUrl = String(formData.get("image_url") ?? "").trim();

    if (imageFile instanceof File && imageFile.size > 0) {
      imageUrl = await uploadMuseumImage(imageFile, "artifacts");
    }

    const metadata = parseMetadataJson(
      String(formData.get("metadata") ?? "{}")
    );

    const parsed = artifactSchema.parse({
      exhibition_id: formData.get("exhibition_id"),
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
      historical_period: formData.get("historical_period"),
      image_url: imageUrl,
      metadata,
    });

    const created = await createArtifact({
      exhibition_id: parsed.exhibition_id,
      title: parsed.title,
      description: parsed.description,
      category: parsed.category,
      historical_period: parsed.historical_period,
      image_url: parsed.image_url,
      metadata,
    });

    revalidateMuseumRoutes(undefined, created.id);
    return { success: true, data: created };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de la création de l'œuvre.",
    };
  }
}

export async function updateArtifactAction(
  id: string,
  formData: FormData
): Promise<ActionResult> {
  try {
    await assertAdminSession();

    const imageFile = formData.get("image_file");
    let imageUrl = String(formData.get("image_url") ?? "").trim();

    if (imageFile instanceof File && imageFile.size > 0) {
      imageUrl = await uploadMuseumImage(imageFile, "artifacts");
    }

    const metadata = parseMetadataJson(
      String(formData.get("metadata") ?? "{}")
    );

    const parsed = artifactSchema.parse({
      exhibition_id: formData.get("exhibition_id"),
      title: formData.get("title"),
      description: formData.get("description"),
      category: formData.get("category"),
      historical_period: formData.get("historical_period"),
      image_url: imageUrl,
      metadata,
    });

    const updated = await updateArtifact(id, {
      exhibition_id: parsed.exhibition_id,
      title: parsed.title,
      description: parsed.description,
      category: parsed.category,
      historical_period: parsed.historical_period,
      image_url: parsed.image_url,
      metadata,
    });

    revalidateMuseumRoutes(undefined, updated.id);
    return { success: true, data: updated };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de la modification de l'œuvre.",
    };
  }
}

export async function deleteArtifactAction(id: string): Promise<ActionResult> {
  try {
    await assertAdminSession();
    await deleteArtifact(id);
    revalidateMuseumRoutes(undefined, id);
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression de l'œuvre.",
    };
  }
}

export async function uploadDocumentAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    await assertAdminSession();

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return {
        success: false,
        error: "Veuillez sélectionner un fichier PDF, DOCX ou TXT à importer.",
      };
    }

    const exhibitionId = String(formData.get("exhibition_id") ?? "").trim() || null;
    const artifactId = String(formData.get("artifact_id") ?? "").trim() || null;

    const result = await ingestDocumentToStorage({
      file,
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      exhibitionId,
      artifactId,
    });

    try {
      await generateChunkEmbeddings(result.documentId);
    } catch (indexError) {
      const supabase = await createServerSupabaseClient();
      await supabase
        .from("documents")
        .update({ processing_status: "failed" })
        .eq("id", result.documentId);
      await supabase.from("ai_activity").insert({
        action: "Document indexing",
        document_id: result.documentId,
        document_title: result.fileUrl.split("/").pop() ?? "Document",
        status: "failed",
        details: {
          error:
            indexError instanceof Error
              ? indexError.message
              : "Échec d'indexation.",
        },
      });
    }

    revalidateMuseumRoutes(undefined, artifactId ?? undefined);
    return { success: true, data: result };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de l'import du document.",
    };
  }
}

export async function deleteDocumentAction(id: string): Promise<ActionResult> {
  try {
    await assertAdminSession();
    await deleteDocumentRecord(id);
    revalidateMuseumRoutes();
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Erreur lors de la suppression du document.",
    };
  }
}

export async function reindexDocumentAction(
  id: string
): Promise<ActionResult<{ chunkCount: number }>> {
  try {
    await assertAdminSession();
    const chunkCount = await generateChunkEmbeddings(id);
    revalidateMuseumRoutes();
    revalidatePath("/admin/ai");
    revalidatePath("/admin/ai/knowledge");
    return { success: true, data: { chunkCount } };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible de réindexer le document.",
    };
  }
}

export async function reindexAllDocumentsAction(): Promise<ActionResult<{ total: number }>> {
  try {
    await assertAdminSession();
    const supabase = await createServerSupabaseClient();
    const { data: documents, error } = await supabase
      .from("documents")
      .select("id")
      .neq("processing_status", "failed");
    if (error) throw new Error(error.message);

    let indexed = 0;
    for (const document of documents ?? []) {
      await generateChunkEmbeddings(document.id);
      indexed += 1;
    }
    revalidateMuseumRoutes();
    revalidatePath("/admin/ai");
    revalidatePath("/admin/ai/knowledge");
    return { success: true, data: { total: indexed } };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible de réindexer l'intégralité du corpus.",
    };
  }
}

export async function analyzeDocumentAction(
  id: string
): Promise<ActionResult<{ analysisId: string; problemCount: number }>> {
  try {
    await assertAdminSession();
    const result = await runAnalysisAgent(id);
    revalidatePath("/admin/ai");
    revalidatePath(`/admin/ai/analysis/${id}`);
    revalidatePath(`/admin/ai/review/${id}`);
    return { success: true, data: result };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'analyser le document.",
    };
  }
}

export async function decideSuggestionAction(
  suggestionId: string,
  status: "accepted" | "rejected" | "modified",
  decisionNote = "",
  modifiedText?: string
): Promise<ActionResult> {
  try {
    const admin = await assertAdminSession();
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase
      .from("document_suggestions")
      .update({
        status,
        decision_note: decisionNote,
        decided_by: admin.email,
        decided_at: new Date().toISOString(),
        proposed_text: modifiedText ?? undefined,
      })
      .eq("id", suggestionId);
    if (error) throw new Error(error.message);
    revalidatePath("/admin/ai");
    revalidatePath("/admin/ai/knowledge");
    return { success: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer la décision.",
    };
  }
}
