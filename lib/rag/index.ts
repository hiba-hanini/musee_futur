import { PLANNED_RAG_STAGES } from "./stages";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { MUSEUM_INVENTORY_ID } from "@/lib/museum/catalog";
import {
  isCorpusDocumentExternalId,
  isCorpusExhibitionName,
} from "@/lib/museum/corpus";
import {
  getDocumentDisplayTitle,
  getRealityLabelFromChunkMetadata,
} from "@/lib/museum/reality";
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
    .select("id, content, metadata, embedding")
    .eq("document_id", documentId)
    .order("chunk_index", { ascending: true });
  if (chunkError) throw new Error(chunkError.message);
  if (!chunkRows?.length) throw new Error("Aucun chunk disponible.");

  const chunksNeedingEmbeddings = chunkRows.filter((row) => row.embedding === null);
  const ai = createGeminiClient();
  for (let offset = 0; offset < chunksNeedingEmbeddings.length; offset += 16) {
    const batch = chunksNeedingEmbeddings.slice(offset, offset + 16);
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
    match_count: Math.min(Math.max((filters?.topK ?? 8) * 8, 64), 200),
    match_threshold: Math.max(filters?.similarityThreshold ?? 0.55, 0.58),
    filter_exhibition_id: filters?.exhibitionId ?? null,
    filter_document_id: filters?.documentId ?? null,
    embedding_provider: EMBEDDING_PROVIDER,
    embedding_model: EMBEDDING_MODEL,
  });
  if (error) throw new Error(`Recherche vectorielle échouée : ${error.message}`);

  const rows = (data ?? []).filter(
    (row) =>
      (row.document_id === MUSEUM_INVENTORY_ID ||
        isCorpusDocumentExternalId(row.metadata?.document_external_id)) &&
      (!filters?.excludeFiction ||
        getRealityLabelFromChunkMetadata(row.metadata) !== "Fiction 2046")
  );
  const documentIds = Array.from(new Set(rows.map((row) => row.document_id)));
  if (documentIds.length === 0) return [];

  const { data: documents, error: documentsError } = await supabase
    .from("documents")
    .select("id, exhibition_id, artifact_id")
    .in("id", documentIds);
  if (documentsError) {
    throw new Error(`Impossible de vérifier les documents de la recherche : ${documentsError.message}`);
  }

  const artifactIds = Array.from(
    new Set(
      (documents ?? [])
        .map((document) => document.artifact_id)
        .filter((id): id is string => Boolean(id))
    )
  );
  const { data: artifacts, error: artifactsError } =
    artifactIds.length > 0
      ? await supabase
          .from("artifacts")
          .select("id, exhibition_id")
          .in("id", artifactIds)
      : { data: [], error: null };
  if (artifactsError) {
    throw new Error(`Impossible de vérifier les œuvres des documents : ${artifactsError.message}`);
  }

  const artifactExhibitionIds = new Map(
    (artifacts ?? []).map((artifact) => [artifact.id, artifact.exhibition_id])
  );
  const exhibitionIds = Array.from(
    new Set(
      (documents ?? [])
        .map(
          (document) =>
            document.exhibition_id ??
            (document.artifact_id
              ? artifactExhibitionIds.get(document.artifact_id)
              : null)
        )
        .filter((id): id is string => Boolean(id))
    )
  );
  if (exhibitionIds.length === 0) return [];

  const { data: exhibitions, error: exhibitionsError } = await supabase
    .from("exhibitions")
    .select("id, title, status")
    .in("id", exhibitionIds);
  if (exhibitionsError) {
    throw new Error(`Impossible de vérifier les expositions des documents : ${exhibitionsError.message}`);
  }

  const publicExhibitionIds = new Set(
    (exhibitions ?? [])
      .filter(
        (exhibition) =>
          exhibition.status === "published" &&
          isCorpusExhibitionName(exhibition.title)
      )
      .map(({ id }) => id)
  );
  const publicDocumentIds = new Set(
    (documents ?? [])
      .filter((document) => {
        const exhibitionId =
          document.exhibition_id ??
          (document.artifact_id
            ? artifactExhibitionIds.get(document.artifact_id)
            : null);
        return Boolean(exhibitionId && publicExhibitionIds.has(exhibitionId));
      })
      .map(({ id }) => id)
  );

  return rows
    .filter((row) => publicDocumentIds.has(row.document_id))
    .slice(0, filters?.topK ?? 8)
    .map((row) => ({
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
    const realityLabel = getRealityLabelFromChunkMetadata(chunk.metadata);
    const sourceTitle = getDocumentDisplayTitle(
      chunk.documentTitle,
      realityLabel
    );
    const source = `[Source: ${sourceTitle} | Statut : ${realityLabel} | ${chunk.pageReference ?? "Emplacement non indiqué"}]`;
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
