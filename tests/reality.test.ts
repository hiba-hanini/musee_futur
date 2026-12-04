import { describe, expect, it } from "vitest";
import {
  getDocumentDisplayTitle,
  getRealityLabel,
  getRealityLabelFromChunkMetadata,
  getRealityLabelFromDocumentContent,
  getRealityLabelFromDocument,
} from "@/lib/museum/reality";
import {
  getCorpusDocumentExternalId,
  isCorpusArtifactExternalId,
  isCorpusDocumentExternalId,
} from "@/lib/museum/corpus";

describe("étiquettes de réalité", () => {
  it("retire les références de revue accolées aux titres fictifs", () => {
    expect(
      getDocumentDisplayTitle(
        "Titre inventé (The Lancet Digital Health)",
        "Fiction 2046"
      )
    ).toBe("Titre inventé");
    expect(getDocumentDisplayTitle("Titre réel (Nature)", "Réel")).toBe(
      "Titre réel (Nature)"
    );
  });

  it("distingue les faits, la fiction et les prévisions non réalisées", () => {
    expect(getRealityLabel("Réel (projet en cours)")).toBe("Réel");
    expect(getRealityLabel("Imaginaire")).toBe("Fiction 2046");
    expect(getRealityLabel("Prévision officielle (non réalisée)")).toBe(
      "Fiction 2046"
    );
  });

  it("lit le statut des documents et des extraits RAG", () => {
    expect(
      getRealityLabelFromDocumentContent(
        "Titre du document\nStatut de réalité : Fiction 2046"
      )
    ).toBe("Fiction 2046");
    expect(
      getRealityLabelFromChunkMetadata({ document_external_id: "D148" })
    ).toBe("Fiction 2046");
    expect(
      getRealityLabelFromChunkMetadata({ document_external_id: "D57" })
    ).toBe("Réel");
  });

  it("identifie les documents réels du classeur qui ne sont pas indexés", () => {
    expect(getRealityLabelFromDocument("ITER Cooperation", null)).toBe("Réel");
    expect(
      getRealityLabelFromDocument(
        "AR6 Synthesis Report – Climate Change 2023",
        null
      )
    ).toBe("Réel");
    expect(getRealityLabelFromDocument("Document inconnu", null)).toBe(
      "Statut à vérifier"
    );
  });

  it("n'accepte que les identifiants présents dans le classeur", () => {
    expect(isCorpusArtifactExternalId("OBJ01")).toBe(true);
    expect(isCorpusArtifactExternalId("OBJ119")).toBe(true);
    expect(isCorpusArtifactExternalId("OBJ120")).toBe(false);
    expect(isCorpusDocumentExternalId("D01")).toBe(true);
    expect(isCorpusDocumentExternalId("D148")).toBe(true);
    expect(isCorpusDocumentExternalId("D149")).toBe(false);
    expect(getCorpusDocumentExternalId("ITER Cooperation", null)).toBe("D51");
    expect(
      getCorpusDocumentExternalId(
        "Titre importé",
        "Titre importé\nID source corpus : D148"
      )
    ).toBe("D148");
  });
});
