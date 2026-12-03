import { uploadMuseumDocumentFile } from "@/lib/services/storage";
import { createDocumentRecord } from "@/lib/services/documents";
import { documentMetadataSchema } from "@/lib/services/validators";
import { DOCUMENT_PROCESSING_STAGES } from "./stages";
import type {
  DocumentIngestionResult,
  TextChunkDraft,
  UploadedDocumentInput,
} from "./types";

export { DOCUMENT_PROCESSING_STAGES };

export class DocumentPipelineNotImplementedError extends Error {
  constructor(stageName: string) {
    super(
      `Fonctionnalité prévue pour une prochaine version : l'étape "${stageName}" du pipeline documentaire n'est pas encore implémentée dans ce POC.`
    );
    this.name = "DocumentPipelineNotImplementedError";
  }
}

/**
 * Étapes 1 & 2 (opérationnelles) : valide l'association, téléverse le fichier
 * vers Supabase Storage et enregistre le document en base PostgreSQL.
 */
export async function ingestDocumentToStorage(
  input: UploadedDocumentInput
): Promise<DocumentIngestionResult> {
  const parsed = documentMetadataSchema.parse({
    title: input.title,
    description: input.description,
    exhibition_id: input.exhibitionId,
    artifact_id: input.artifactId,
  });

  const uploaded = await uploadMuseumDocumentFile(input.file);

  const created = await createDocumentRecord({
    title: parsed.title,
    description: parsed.description,
    exhibition_id: parsed.exhibition_id,
    artifact_id: parsed.artifact_id,
    file_url: uploaded.publicUrl,
    file_type: uploaded.fileType,
    content: null,
    processing_status: "uploaded",
  });

  return {
    documentId: created.id,
    fileUrl: created.file_url,
    fileType: created.file_type,
    processingStatus: created.processing_status,
    nextPlannedStage: "text_extraction",
  };
}

/**
 * Étape 3 (non implémentée) : extraction future du texte depuis PDF / TXT.
 */
export async function extractDocumentText(
  documentId: string
): Promise<string> {
  void documentId;
  throw new DocumentPipelineNotImplementedError("extractDocumentText");
}

/**
 * Étape 4 (non implémentée) : découpage futur du texte en chunks normalisés.
 */
export function splitTextIntoChunks(text: string): TextChunkDraft[] {
  void text;
  throw new DocumentPipelineNotImplementedError("splitTextIntoChunks");
}

/**
 * Étape 5 (non implémentée) : persistance future des chunks dans public.document_chunks.
 */
export async function persistDocumentChunks(
  documentId: string,
  chunks: TextChunkDraft[]
): Promise<void> {
  void documentId;
  void chunks;
  throw new DocumentPipelineNotImplementedError("persistDocumentChunks");
}
