import type { Json } from "@/types/database";

export interface RagStageDescriptor {
  step: number;
  id:
    | "embedding_generation"
    | "pgvector_indexing"
    | "semantic_search"
    | "llm_context_retrieval";
  label: string;
  description: string;
  status: "planned_next_version";
}

export interface SemanticSearchFilters {
  exhibitionId?: string;
  artifactId?: string;
  topK?: number;
  similarityThreshold?: number;
}

export interface RetrievedChunkContext {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  content: string;
  similarity: number;
  metadata: Record<string, Json>;
}

export interface RagQueryContext {
  question: string;
  retrievedChunks: RetrievedChunkContext[];
  formattedContext: string;
}
