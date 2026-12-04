import { readFile } from "node:fs/promises";
import path from "node:path";
import { uploadMuseumDocumentFile } from "@/lib/services/storage";
import { createDocumentRecord } from "@/lib/services/documents";
import { documentMetadataSchema } from "@/lib/services/validators";
import { DOCUMENT_PROCESSING_STAGES } from "./stages";
import type {
  DocumentIngestionResult,
  TextChunkDraft,
  UploadedDocumentInput,
} from "./types";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";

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

export function resolveLocalDocumentPath(fileUrl: string): string | null {
  if (!fileUrl.startsWith("/documents/")) return null;

  const documentsDirectory = path.resolve(process.cwd(), "public", "documents");
  const localPath = path.resolve(process.cwd(), "public", `.${fileUrl}`);
  const relativePath = path.relative(documentsDirectory, localPath);
  if (
    !relativePath ||
    relativePath === ".." ||
    relativePath.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativePath)
  ) {
    throw new Error("Chemin de document local invalide.");
  }
  return localPath;
}

/** Étape 3 : extrait le texte d'un document local ou distant. */
export async function extractDocumentText(
  documentId: string
): Promise<string> {
  const supabase = createServiceRoleSupabaseClient();
  const { data: document, error } = await supabase
    .from("documents")
    .select("id, title, file_url, file_type")
    .eq("id", documentId)
    .maybeSingle();

  if (error) throw new Error(`Impossible de lire le document : ${error.message}`);
  if (!document) throw new Error("Document introuvable.");

  const localPath = resolveLocalDocumentPath(document.file_url);
  let buffer: Buffer;
  if (localPath) {
    buffer = await readFile(localPath);
  } else {
    const response = await fetch(document.file_url);
    if (!response.ok) {
      throw new Error(`Impossible de télécharger le document (${response.status}).`);
    }
    buffer = Buffer.from(await response.arrayBuffer());
  }

  let text = "";
  if (document.file_type === "txt") {
    text = buffer.toString("utf8");
  } else if (document.file_type === "docx") {
    const mammoth = await import("mammoth");
    const extracted = await mammoth.extractRawText({
      buffer,
    });
    text = extracted.value;
  } else if (document.file_type === "pdf") {
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    const extracted = await parser.getText();
    text = extracted.text;
    await parser.destroy();
  }

  text = text.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  if (!text) throw new Error("Aucun texte exploitable n'a pu être extrait.");

  const { error: updateError } = await supabase
    .from("documents")
    .update({ content: text, processing_status: "extracted" })
    .eq("id", documentId);
  if (updateError) {
    throw new Error(`Impossible d'enregistrer le texte extrait : ${updateError.message}`);
  }
  return text;
}

/**
 * Étape 4 (non implémentée) : découpage futur du texte en chunks normalisés.
 */
export function splitTextIntoChunks(
  text: string,
  options: { maxChars?: number; overlapChars?: number } = {}
): TextChunkDraft[] {
  const maxChars = options.maxChars ?? 1800;
  const overlapChars = options.overlapChars ?? 180;
  const normalized = text.replace(/\r/g, "").trim();
  if (!normalized) return [];

  const paragraphs = normalized
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let buffer = "";
  for (const paragraph of paragraphs) {
    if (buffer && buffer.length + paragraph.length + 2 > maxChars) {
      chunks.push(buffer.trim());
      const overlap = buffer.slice(Math.max(0, buffer.length - overlapChars));
      buffer = `${overlap}\n\n${paragraph}`;
    } else {
      buffer = buffer ? `${buffer}\n\n${paragraph}` : paragraph;
    }

    while (buffer.length > maxChars) {
      const splitAt = buffer.lastIndexOf(". ", maxChars);
      const safeAt = splitAt > maxChars * 0.55 ? splitAt + 1 : maxChars;
      chunks.push(buffer.slice(0, safeAt).trim());
      buffer = `${buffer.slice(Math.max(0, safeAt - overlapChars)).trim()}\n\n`;
    }
  }
  if (buffer.trim()) chunks.push(buffer.trim());

  return chunks.filter(Boolean).map((content, chunkIndex) => ({
    chunkIndex,
    content,
    metadata: {
      chunk_index: chunkIndex,
      char_count: content.length,
      extraction_method: "paragraph-aware-sliding-window",
    },
  }));
}

/**
 * Étape 5 (non implémentée) : persistance future des chunks dans public.document_chunks.
 */
export async function persistDocumentChunks(
  documentId: string,
  chunks: TextChunkDraft[]
): Promise<void> {
  if (chunks.length === 0) throw new Error("Aucun chunk à enregistrer.");
  const supabase = createServiceRoleSupabaseClient();
  const { data: existingChunks, error: existingError } = await supabase
    .from("document_chunks")
    .select("chunk_index, content")
    .eq("document_id", documentId)
    .order("chunk_index", { ascending: true });
  if (existingError) {
    throw new Error(`Impossible de vérifier les anciens chunks : ${existingError.message}`);
  }

  const chunksAreUnchanged =
    existingChunks?.length === chunks.length &&
    chunks.every(
      (chunk, index) =>
        existingChunks[index]?.chunk_index === chunk.chunkIndex &&
        existingChunks[index]?.content === chunk.content
    );

  if (!chunksAreUnchanged) {
    const { error: deleteError } = await supabase
      .from("document_chunks")
      .delete()
      .eq("document_id", documentId);
    if (deleteError) {
      throw new Error(`Impossible de remplacer les anciens chunks : ${deleteError.message}`);
    }

    const { error: insertError } = await supabase
      .from("document_chunks")
      .insert(
        chunks.map((chunk) => ({
          document_id: documentId,
          chunk_index: chunk.chunkIndex,
          content: chunk.content,
          metadata: chunk.metadata,
          embedding: null,
        }))
      );
    if (insertError) {
      throw new Error(`Impossible d'enregistrer les chunks : ${insertError.message}`);
    }
  }

  const { error: updateError } = await supabase
    .from("documents")
    .update({ processing_status: "chunked" })
    .eq("id", documentId);
  if (updateError) {
    throw new Error(`Impossible de mettre à jour le statut : ${updateError.message}`);
  }
}
