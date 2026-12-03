import { describe, expect, it } from "vitest";
import {
  DOCUMENT_PROCESSING_STAGES,
  splitTextIntoChunks,
} from "@/lib/document-processing/pipeline";
import { PLANNED_RAG_STAGES } from "@/lib/rag";
import {
  EMBEDDING_DIMENSION,
  EMBEDDING_MODEL,
  EMBEDDING_PROVIDER,
} from "@/lib/rag/config";
import { validateEmbeddingVector } from "@/lib/rag";

describe("Architecture documentaire & RAG futur (non simulés)", () => {
  it("déclare les cinq étapes du pipeline documentaire", () => {
    expect(DOCUMENT_PROCESSING_STAGES).toHaveLength(5);
    expect(DOCUMENT_PROCESSING_STAGES.every((stage) => stage.status === "implemented")).toBe(true);
  });

  it("segmente le texte en chunks cohérents avec chevauchement", () => {
    const text = `${"Premier paragraphe documentaire.".repeat(35)}\n\n${"Deuxième paragraphe documentaire.".repeat(35)}`;
    const chunks = splitTextIntoChunks(text, { maxChars: 500, overlapChars: 80 });
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.content.length <= 700)).toBe(true);
    expect(chunks[0].metadata.chunk_index).toBe(0);
  });

  it("déclare les quatre opérations RAG comme implémentées", () => {
    expect(PLANNED_RAG_STAGES).toHaveLength(4);
    expect(PLANNED_RAG_STAGES.every((stage) => stage.status === "implemented")).toBe(true);
  });

  it("centralise Gemini en 1536 dimensions avec les mêmes constantes", () => {
    expect(EMBEDDING_PROVIDER).toBe("gemini");
    expect(EMBEDDING_MODEL).toBe("gemini-embedding-001");
    expect(EMBEDDING_DIMENSION).toBe(1536);
  });

  it("valide la génération du vecteur Gemini et rejette une mauvaise dimension", () => {
    const generated = new Array(EMBEDDING_DIMENSION).fill(0.25);
    expect(validateEmbeddingVector(generated)).toEqual(generated);
    expect(() => validateEmbeddingVector(new Array(768).fill(0.25))).toThrow(
      "dimension attendue 1536"
    );
  });
});
