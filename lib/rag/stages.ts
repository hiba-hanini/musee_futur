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
      "Prévu pour une prochaine version : vectorisation des chunks (dimension 1536) via un modèle d'embedding.",
    status: "planned_next_version",
  },
  {
    step: 7,
    id: "pgvector_indexing",
    label: "Indexation vectorielle pgvector",
    description:
      "Schéma prêt (extension vector + index HNSW sur document_chunks.embedding). Alimentation prévue dans la prochaine version.",
    status: "planned_next_version",
  },
  {
    step: 8,
    id: "semantic_search",
    label: "Recherche sémantique",
    description:
      "Prévu pour une prochaine version : fonction RPC SQL match_document_chunks par similarité cosinus.",
    status: "planned_next_version",
  },
  {
    step: 9,
    id: "llm_context_retrieval",
    label: "Récupération du contexte pour un LLM",
    description:
      "Prévu pour une prochaine version : assemblage des passages pertinents et citations documentaires pour l'assistant IA.",
    status: "planned_next_version",
  },
] as const;
