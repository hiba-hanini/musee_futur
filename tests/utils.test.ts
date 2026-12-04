import { describe, expect, it } from "vitest";
import { getFirstSentence } from "@/lib/utils";

describe("résumé des cartes", () => {
  it("limite une description à sa première phrase", () => {
    expect(getFirstSentence("Une réussite humaine. Une autre histoire !")).toBe(
      "Une réussite humaine."
    );
    expect(getFirstSentence("Une phrase sans ponctuation")).toBe(
      "Une phrase sans ponctuation"
    );
  });
});
