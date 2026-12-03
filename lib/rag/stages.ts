import type { RagStageDescriptor } from "./types";

/**
 * Feuille de route technique du futur module RAG (étapes 6 à 9).
 * Aucune de ces étapes n'est implémentée ou simulée dans ce POC.
 */
export const PLANNED_RAG_STAGES: readonly RagStageDescriptor[] = [
  {
    step: 6,
    id: "embedding_generation",
    label: "Génération des embeddings",
    description:
      "Vectorisation Gemini (gemini-embedding-001, dimension 1536).",
    status: "implemented",
  },
  {
    step: 7,
    id: "pgvector_indexing",
    label: "Indexation vectorielle pgvector",
    description:
      "Index HNSW Supabase avec alimentation des vecteurs lors de la réindexation.",
    status: "implemented",
  },
  {
    step: 8,
    id: "semantic_search",
    label: "Recherche sémantique",
    description:
      "Fonction RPC match_document_chunks avec seuil et filtres.",
    status: "implemented",
  },
  {
    step: 9,
    id: "llm_context_retrieval",
    label: "Récupération du contexte pour un LLM",
    description:
      "Assemblage dédupliqué des passages pertinents avec références aux sources.",
    status: "implemented",
  },
] as const;
