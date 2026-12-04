import { describe, expect, it } from "vitest";
import {
  getCorpusDocumentDuplicateNote,
  getCorpusExhibitionOrder,
  getCorpusThemeOverlapNote,
  isCorpusExhibitionName,
} from "@/lib/museum/corpus";

describe("corpus source du musée", () => {
  it("n'expose que les salles issues du classeur", () => {
    expect(isCorpusExhibitionName("Salle 1 – L'éveil des machines")).toBe(true);
    expect(isCorpusExhibitionName("salle 1 – l'eveil des machines")).toBe(true);
    expect(isCorpusExhibitionName("histoire d'info quantique")).toBe(false);
    expect(
      isCorpusExhibitionName("Archives quantiques et cryptographie post-humaine")
    ).toBe(false);
  });

  it("ordonne les salles et signale les thèmes voisins sans les fusionner", () => {
    expect(
      getCorpusExhibitionOrder("Salle 8 – Climat, énergie et société")
    ).toBeLessThan(
      getCorpusExhibitionOrder(
        "Exposition éphémère – Le cabinet des curiosités"
      )
    );
    expect(
      getCorpusThemeOverlapNote("Salle 4 – L'énergie des étoiles")
    ).toContain("les deux salles restent distinctes");
  });

  it("signale le doublon Transformer sans retirer de fiche", () => {
    expect(getCorpusDocumentDuplicateNote("D08")).toContain("D56");
    expect(getCorpusDocumentDuplicateNote("D56")).toContain("D08");
    expect(getCorpusDocumentDuplicateNote("D57")).toBeNull();
  });
});
