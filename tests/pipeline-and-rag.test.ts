import { describe, expect, it } from "vitest";
import {
  DOCUMENT_PROCESSING_STAGES,
  DocumentPipelineNotImplementedError,
  extractDocumentText,
  persistDocumentChunks,
  splitTextIntoChunks,
} from "@/lib/document-processing/pipeline";
import {
  PLANNED_RAG_STAGES,
  RagNotImplementedError,
  buildRagPromptContext,
  generateChunkEmbeddings,
  searchSemanticChunks,
} from "@/lib/rag";

describe("Architecture documentaire & RAG futur (non simulés)", () => {
  it("distingue explicitement les étapes implémentées (1-2) et planifiées (3-5)", () => {
    expect(DOCUMENT_PROCESSING_STAGES).toHaveLength(5);
    expect(DOCUMENT_PROCESSING_STAGES[0].status).toBe("implemented");
    expect(DOCUMENT_PROCESSING_STAGES[1].status).toBe("implemented");
    expect(DOCUMENT_PROCESSING_STAGES[2].status).toBe("planned_next_version");
    expect(DOCUMENT_PROCESSING_STAGES[3].status).toBe("planned_next_version");
    expect(DOCUMENT_PROCESSING_STAGES[4].status).toBe("planned_next_version");
  });

  it("lève une erreur explicite pour les étapes documentaires non implémentées", async () => {
    await expect(extractDocumentText("doc-1")).rejects.toThrow(
      DocumentPipelineNotImplementedError
    );
    expect(() => splitTextIntoChunks("exemple")).toThrow(
      DocumentPipelineNotImplementedError
    );
    await expect(persistDocumentChunks("doc-1", [])).rejects.toThrow(
      DocumentPipelineNotImplementedError
    );
  });

  it("déclare les étapes 6 à 9 du RAG sans les simuler", async () => {
    expect(PLANNED_RAG_STAGES).toHaveLength(4);
    expect(PLANNED_RAG_STAGES.every((s) => s.status === "planned_next_version")).toBe(
      true
    );

    await expect(generateChunkEmbeddings("doc-1")).rejects.toThrow(
      RagNotImplementedError
    );
    await expect(searchSemanticChunks("question")).rejects.toThrow(
      RagNotImplementedError
    );
    await expect(buildRagPromptContext("question")).rejects.toThrow(
      RagNotImplementedError
    );
  });
});
