import type { DocumentPipelineStage } from "./types";

/**
 * Cartographie officielle du pipeline documentaire du Musée du Futur.
 * Les étapes 1 et 2 sont opérationnelles dans ce POC.
 * Les étapes 3 à 5 sont préparées architecturalement pour la prochaine version.
 */
export const DOCUMENT_PROCESSING_STAGES: readonly DocumentPipelineStage[] = [
  {
    step: 1,
    id: "upload",
    label: "Upload & validation serveur",
    description:
      "Réception du fichier PDF/TXT, validation MIME/taille et vérification des associations exposition/œuvre.",
    status: "implemented",
  },
  {
    step: 2,
    id: "storage",
    label: "Stockage Supabase Storage & métadonnées",
    description:
      "Persistance du binaire dans le bucket museum-documents et création de l'entrée dans public.documents (statut uploaded).",
    status: "implemented",
  },
  {
    step: 3,
    id: "text_extraction",
    label: "Extraction du texte brut",
    description:
      "Prévu pour la prochaine version : extraction du texte des PDF/TXT et mise à jour de documents.content (statut extracted).",
    status: "planned_next_version",
  },
  {
    step: 4,
    id: "chunking",
    label: "Découpage sémantique en chunks",
    description:
      "Prévu pour la prochaine version : segmentation avec chevauchement (overlap) et métadonnées contextuelles.",
    status: "planned_next_version",
  },
  {
    step: 5,
    id: "chunk_persistence",
    label: "Stockage des chunks dans PostgreSQL",
    description:
      "Prévu pour la prochaine version : insertion dans public.document_chunks (statut chunked) avant vectorisation pgvector.",
    status: "planned_next_version",
  },
] as const;
