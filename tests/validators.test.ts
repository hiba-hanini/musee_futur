import { describe, expect, it } from "vitest";
import {
  artifactSchema,
  documentMetadataSchema,
  exhibitionSchema,
  parseMetadataJson,
  resolveDocumentFileType,
  validateDocumentFile,
  validateImageFile,
} from "@/lib/services/validators";
import { slugify } from "@/lib/utils";

describe("slugify", () => {
  it("normalise les accents et caractères spéciaux en slug valide", () => {
    expect(slugify("L'exploration spatiale du futur !")).toBe(
      "l-exploration-spatiale-du-futur"
    );
    expect(slugify("Les civilisations de demain — Édition 2")).toBe(
      "les-civilisations-de-demain-edition-2"
    );
    expect(slugify("Salle 4 – L'énergie des étoiles")).toBe(
      "salle-4-l-energie-des-etoiles"
    );
    expect(slugify("E\u0301nergie")).toBe("energie");
  });
});

describe("exhibitionSchema", () => {
  it("valide une exposition conforme", () => {
    const res = exhibitionSchema.parse({
      title: "Les origines de l'IA",
      slug: "",
      description: "Une traversée spéculative des automates aux réseaux.",
      cover_image_url: "/images/expo-ia.svg",
      category: "Intelligence Artificielle",
      status: "published",
    });
    expect(res.status).toBe("published");
    expect(res.slug).toBe("");
  });

  it("rejette un titre trop court ou une URL d'image invalide", () => {
    expect(() =>
      exhibitionSchema.parse({
        title: "A",
        description: "Description suffisamment longue.",
        cover_image_url: "ftp://invalid",
        category: "IA",
        status: "draft",
      })
    ).toThrow();
  });
});

describe("artifactSchema & parseMetadataJson", () => {
  it("valide une œuvre complète et parse ses métadonnées JSONB", () => {
    const metadata = parseMetadataJson('{"indice": "A-014", "materiaux": ["Quartz"]}');
    const parsed = artifactSchema.parse({
      exhibition_id: "11111111-1111-4111-8111-111111111101",
      title: "Perceptron Optique Mark-IV",
      description: "Dispositif optique fictif à 512 lentilles de quartz.",
      category: "Calculateur Analogique",
      historical_period: "v. 1964 (fiction)",
      image_url: "/images/artifact-perceptron.svg",
      metadata,
    });
    expect(parsed.metadata).toEqual({ indice: "A-014", materiaux: ["Quartz"] });
  });

  it("rejette un JSON invalide ou un tableau JSON", () => {
    expect(() => parseMetadataJson("{invalid")).toThrow();
    expect(() => parseMetadataJson("[1, 2, 3]")).toThrow();
  });
});

describe("documentMetadataSchema & file validation", () => {
  it("exige au moins exhibition_id ou artifact_id", () => {
    expect(() =>
      documentMetadataSchema.parse({
        title: "Document orphelin",
        description: "Sans lien",
        exhibition_id: "",
        artifact_id: "",
      })
    ).toThrow();
  });

  it("accepte un document lié uniquement à une exposition, uniquement à une œuvre, ou aux deux", () => {
    const expoOnly = documentMetadataSchema.parse({
      title: "Dossier expo",
      exhibition_id: "11111111-1111-4111-8111-111111111101",
      artifact_id: "",
    });
    expect(expoOnly.exhibition_id).toBe("11111111-1111-4111-8111-111111111101");
    expect(expoOnly.artifact_id).toBeNull();

    const artifactOnly = documentMetadataSchema.parse({
      title: "Notice œuvre",
      exhibition_id: "",
      artifact_id: "22222222-2222-4222-8222-222222222101",
    });
    expect(artifactOnly.exhibition_id).toBeNull();
    expect(artifactOnly.artifact_id).toBe("22222222-2222-4222-8222-222222222101");
  });

  it("accepte uniquement les fichiers PDF et TXT non vides", () => {
    const txtFile = new File(["contenu test"], "corpus.txt", { type: "text/plain" });
    expect(resolveDocumentFileType(txtFile)).toBe("txt");
    expect(validateDocumentFile(txtFile)).toBe("txt");

    const pdfFile = new File(["%PDF-1.4"], "dossier.pdf", { type: "application/pdf" });
    expect(validateDocumentFile(pdfFile)).toBe("pdf");

    const exeFile = new File(["MZ"], "malware.exe", { type: "application/octet-stream" });
    expect(() => validateDocumentFile(exeFile)).toThrow();
  });

  it("valide les formats d'images autorisés", () => {
    const pngFile = new File([new Uint8Array([137, 80, 78, 71])], "cover.png", {
      type: "image/png",
    });
    expect(() => validateImageFile(pngFile)).not.toThrow();

    const badImg = new File(["text"], "cover.txt", { type: "text/plain" });
    expect(() => validateImageFile(badImg)).toThrow();
  });
});
