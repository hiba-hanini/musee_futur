import { PLANNED_RAG_STAGES } from "./stages";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import {
  EMBEDDING_DIMENSION,
  EMBEDDING_MODEL,
  EMBEDDING_PROVIDER,
  createGeminiClient,
  getGeminiConfig,
} from "./config";
import {
  extractDocumentText,
  persistDocumentChunks,
  splitTextIntoChunks,
} from "@/lib/document-processing/pipeline";
import type {
  RagQueryContext,
  RetrievedChunkContext,
  SemanticSearchFilters,
} from "./types";

export { PLANNED_RAG_STAGES };

export class RagNotImplementedError extends Error {
  constructor(operation: string) {
    super(
      `Module RAG non implémenté dans ce POC : "${operation}" est prévu pour une prochaine version.`
    );
    this.name = "RagNotImplementedError";
  }
}

export function validateEmbeddingVector(
  embedding: number[] | undefined
): number[] {
  if (
    !embedding ||
    embedding.length !== EMBEDDING_DIMENSION ||
    embedding.some((value) => !Number.isFinite(value))
  ) {
    throw new Error(
      `Embedding Gemini invalide : dimension attendue ${EMBEDDING_DIMENSION}.`
    );
  }
  return embedding;
}

export async function generateGeminiEmbedding(
  text: string,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY" = "RETRIEVAL_QUERY"
): Promise<number[]> {
  const ai = createGeminiClient();
  const response = await ai.models.embedContent({
    model: EMBEDDING_MODEL,
    contents: [text],
    config: {
      taskType,
      outputDimensionality: EMBEDDING_DIMENSION,
    },
  });
  return validateEmbeddingVector(response.embeddings?.[0]?.values);
}

export async function generateChunkEmbeddings(
  documentId: string
): Promise<number> {
  getGeminiConfig();

  const supabase = createServiceRoleSupabaseClient();
  const { data: document, error: documentError } = await supabase
    .from("documents")
    .select("id, content")
    .eq("id", documentId)
    .maybeSingle();
  if (documentError) throw new Error(documentError.message);
  if (!document) throw new Error("Document introuvable.");

  const text = document.content?.trim() || await extractDocumentText(documentId);
  const chunks = splitTextIntoChunks(text);
  await persistDocumentChunks(documentId, chunks);

  const { data: chunkRows, error: chunkError } = await supabase
    .from("document_chunks")
    .select("id, content, metadata")
    .eq("document_id", documentId)
    .order("chunk_index", { ascending: true });
  if (chunkError) throw new Error(chunkError.message);
  if (!chunkRows?.length) throw new Error("Aucun chunk disponible.");

  const ai = createGeminiClient();
  for (let offset = 0; offset < chunkRows.length; offset += 16) {
    const batch = chunkRows.slice(offset, offset + 16);
    const response = await ai.models.embedContent({
      model: EMBEDDING_MODEL,
      contents: batch.map((row) => row.content),
      config: {
        taskType: "RETRIEVAL_DOCUMENT",
        outputDimensionality: EMBEDDING_DIMENSION,
      },
    });
    const embeddings = response.embeddings ?? [];
    if (embeddings.length !== batch.length) {
      throw new Error("Gemini n'a retourné aucun embedding pour certains chunks.");
    }
    for (let index = 0; index < embeddings.length; index += 1) {
      const embedding = validateEmbeddingVector(embeddings[index]?.values);
      const { error: updateError } = await supabase
        .from("document_chunks")
        .update({ embedding })
        .eq("id", batch[index].id);
      if (updateError) throw new Error(updateError.message);
      const { error: metadataError } = await supabase
        .from("document_chunks")
        .update({
          metadata: {
            ...(batch[index].metadata ?? {}),
            embedding_provider: EMBEDDING_PROVIDER,
            embedding_model: EMBEDDING_MODEL,
            embedding_dimension: EMBEDDING_DIMENSION,
          },
        })
        .eq("id", batch[index].id);
      if (metadataError) throw new Error(metadataError.message);
    }
  }

  const { error: documentUpdateError } = await supabase
    .from("documents")
    .update({
      processing_status: "indexed",
      embedding_provider: EMBEDDING_PROVIDER,
      embedding_model: EMBEDDING_MODEL,
      embedding_dimension: EMBEDDING_DIMENSION,
    })
    .eq("id", documentId);
  if (documentUpdateError) throw new Error(documentUpdateError.message);

  return chunkRows.length;
}

export async function searchSemanticChunks(
  query: string,
  filters?: SemanticSearchFilters
): Promise<RetrievedChunkContext[]> {
  if (!query.trim()) return [];
  getGeminiConfig();
  const queryEmbedding = await generateGeminiEmbedding(
    query.trim(),
    "RETRIEVAL_QUERY"
  );

  const supabase = createServiceRoleSupabaseClient();
  const { data, error } = await supabase.rpc("match_document_chunks", {
    query_embedding: queryEmbedding,
    match_count: filters?.topK ?? 8,
    match_threshold: filters?.similarityThreshold ?? 0.55,
    filter_exhibition_id: filters?.exhibitionId ?? null,
    filter_document_id: filters?.documentId ?? null,
    embedding_provider: EMBEDDING_PROVIDER,
    embedding_model: EMBEDDING_MODEL,
  });
  if (error) throw new Error(`Recherche vectorielle échouée : ${error.message}`);

  return (data ?? []).map((row) => ({
    chunkId: row.chunk_id,
    documentId: row.document_id,
    documentTitle: row.document_title,
    content: row.content,
    similarity: row.similarity,
    metadata: row.metadata,
    pageReference:
      typeof row.metadata?.page === "number"
        ? `Page ${row.metadata.page}`
        : typeof row.metadata?.paragraph === "number"
          ? `Paragraphe ${row.metadata.paragraph}`
          : undefined,
  }));
}

export async function buildRagPromptContext(
  question: string,
  filters?: SemanticSearchFilters
): Promise<RagQueryContext> {
  const retrievedChunks = await searchSemanticChunks(question, filters);
  const strongestByDocument = new Map<string, RetrievedChunkContext>();
  for (const chunk of retrievedChunks) {
    const normalized = chunk.content.trim();
    if (!normalized) continue;
    const existing = strongestByDocument.get(chunk.documentId);
    if (!existing || chunk.similarity > existing.similarity) {
      strongestByDocument.set(chunk.documentId, chunk);
    }
  }
  const unique = Array.from(strongestByDocument.values()).sort(
    (a, b) => b.similarity - a.similarity
  );

  let formattedContext = "";
  let currentLength = 0;
  const selected: RetrievedChunkContext[] = [];
  for (const chunk of unique) {
    const source = `[Source: ${chunk.documentTitle} | ${chunk.pageReference ?? "Emplacement non indiqué"}]`;
    const block = `${source}\n${chunk.content}`;
    if (currentLength + block.length > 10000) break;
    formattedContext += `${formattedContext ? "\n\n" : ""}${block}`;
    currentLength += block.length;
    selected.push(chunk);
  }

  return {
    question,
    retrievedChunks: selected,
    formattedContext,
  };
}
