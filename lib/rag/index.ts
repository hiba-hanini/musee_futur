import { PLANNED_RAG_STAGES } from "./stages";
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

export async function generateChunkEmbeddings(
  documentId: string
): Promise<never> {
  void documentId;
  throw new RagNotImplementedError("generateChunkEmbeddings");
}

export async function searchSemanticChunks(
  query: string,
  filters?: SemanticSearchFilters
): Promise<RetrievedChunkContext[]> {
  void query;
  void filters;
  throw new RagNotImplementedError("searchSemanticChunks");
}

export async function buildRagPromptContext(
  question: string,
  filters?: SemanticSearchFilters
): Promise<RagQueryContext> {
  void question;
  void filters;
  throw new RagNotImplementedError("buildRagPromptContext");
}
