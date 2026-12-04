import { describe, expect, it } from "vitest";
import { isCorpusExhibitionName } from "@/lib/museum/corpus";

describe("corpus source du musée", () => {
  it("n'expose que les salles issues du classeur", () => {
    expect(isCorpusExhibitionName("Salle 1 – L'éveil des machines")).toBe(true);
    expect(isCorpusExhibitionName("salle 1 – l'eveil des machines")).toBe(true);
    expect(isCorpusExhibitionName("histoire d'info quantique")).toBe(false);
    expect(
      isCorpusExhibitionName("Archives quantiques et cryptographie post-humaine")
    ).toBe(false);
  });
});
