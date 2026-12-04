import { GoogleGenAI } from "@google/genai";
import { afterEach, describe, expect, it, vi } from "vitest";
import path from "node:path";
import {
  resolveLocalDocumentPath,
  DOCUMENT_PROCESSING_STAGES,
  splitTextIntoChunks,
} from "@/lib/document-processing/pipeline";
import { PLANNED_RAG_STAGES } from "@/lib/rag";
import {
  EMBEDDING_DIMENSION,
  EMBEDDING_MODEL,
  EMBEDDING_PROVIDER,
} from "@/lib/rag/config";
import * as ragConfig from "@/lib/rag/config";
import { generateGeminiEmbedding, validateEmbeddingVector } from "@/lib/rag";
import {
  buildMuseumInventoryFallback,
  isExhibitionAvailabilityQuestion,
  isMuseumContentQuestion,
} from "@/lib/museum/inventory-fallback";
import { buildMuseumInventoryText } from "@/lib/museum/catalog";
import { localizeZoneLabels } from "@/lib/museum/presentation";

afterEach(() => vi.restoreAllMocks());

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

  it("résout les fichiers locaux du corpus sans autoriser de sortie du dossier public", () => {
    expect(resolveLocalDocumentPath("/documents/dossier-origines-ia.txt")).toBe(
      path.resolve(process.cwd(), "public", "documents", "dossier-origines-ia.txt")
    );
    expect(resolveLocalDocumentPath("https://example.test/document.txt")).toBeNull();
    expect(() => resolveLocalDocumentPath("/documents/../../secret.txt")).toThrow(
      "Chemin de document local invalide."
    );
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

  it("appelle Gemini avec le modèle et la dimension attendus pour une question", async () => {
    const client = new GoogleGenAI({ apiKey: "test-key" });
    const vector = new Array(EMBEDDING_DIMENSION).fill(0.25);
    const embedContent = vi
      .spyOn(client.models, "embedContent")
      .mockResolvedValue({ embeddings: [{ values: vector }] });
    vi.spyOn(ragConfig, "createGeminiClient").mockReturnValue(client);

    await expect(generateGeminiEmbedding("Question de test")).resolves.toEqual(vector);
    expect(embedContent).toHaveBeenCalledWith({
      model: EMBEDDING_MODEL,
      contents: ["Question de test"],
      config: {
        taskType: "RETRIEVAL_QUERY",
        outputDimensionality: EMBEDDING_DIMENSION,
      },
    });
  });

  it("reconnaît les questions sur le contenu du musée sans dépendre des accents", () => {
    expect(isMuseumContentQuestion("Quelles expositions sont disponibles ?")).toBe(true);
    expect(isMuseumContentQuestion("Quels artefacts sont exposés ?")).toBe(true);
    expect(isMuseumContentQuestion("Quel temps fera-t-il demain ?")).toBe(false);
    expect(
      isExhibitionAvailabilityQuestion("Quelles expositions sont disponibles ?")
    ).toBe(true);
    expect(
      isExhibitionAvailabilityQuestion(
        "Quelles expositions abordent la transition écologique ?"
      )
    ).toBe(true);
  });

  it("construit l'inventaire à partir des galeries, artefacts, ères et archives fournis", () => {
    const inventory = buildMuseumInventoryText({
      exhibitions: [{
        id: "gallery-1",
        title: "Salle 1 – L'éveil des machines",
        slug: "salle-1-eveil-des-machines",
        description: "Description de test suffisamment longue.",
        category: "Histoire",
        status: "published",
        era_start: 2006,
        era_end: 2010,
        zone_code: "AI LAB",
        is_speculative: false,
      }],
      artifacts: [
        {
          id: "artifact-1",
          title: "Artefact de test",
          description: "Description d'artefact suffisamment longue.",
          category: "Objet",
          historical_period: "2007",
          exhibition_id: "gallery-1",
          metadata: { corpus_external_id: "OBJ01", status: "Réel" },
        },
        {
          id: "artifact-outside-corpus",
          title: "Artefact hors classeur",
          description: "Contenu absent du classeur.",
          category: "Objet",
          historical_period: "2007",
          exhibition_id: "gallery-1",
          metadata: {},
        },
      ],
      milestones: [{
        period_code: "2006-2010",
        year_start: 2006,
        year_end: 2010,
        title: "Ère de test",
        subtitle: "Repère",
        narrative: "Narration de test suffisamment longue.",
        innovations: ["Innovation de test"],
        is_speculative: false,
      }],
      documents: [
        {
          title: "Archive de test",
          description: "Description d'archive.",
          file_type: "txt",
          exhibition_id: "gallery-1",
          artifact_id: null,
          content: "Statut de réalité : Réel",
          corpus_external_id: "D01",
        },
        {
          title: "Archive hors classeur",
          description: "Contenu absent du classeur.",
          file_type: "txt",
          exhibition_id: "gallery-1",
          artifact_id: null,
          content: null,
        },
      ],
    });

    expect(inventory).toContain("GALERIE | Publiée | Salle 1 – L'éveil des machines");
    expect(inventory).toContain(
      "ARTEFACT | Artefact de test | Réalité : Réel | Galerie : Salle 1 – L'éveil des machines"
    );
    expect(inventory).not.toContain("Artefact hors classeur");
    expect(inventory).toContain("ÈRE | 2006-2010 | 2006–2010 | Ère de test");
    expect(inventory).toContain(
      "ARCHIVE | Archive de test | Réalité : Réel | Galerie : Salle 1 – L'éveil des machines"
    );
    expect(inventory).not.toContain("Archive hors classeur");
  });

  it("traduit les codes de zones affichés dans les réponses sans modifier les sources", () => {
    expect(localizeZoneLabels("Zone : DIGITAL REVOLUTION")).toBe(
      "Zone : Révolution numérique"
    );
  });

  it("fournit les galeries et artefacts réels à partir de l'inventaire en repli", () => {
    const inventory = [
      "GALERIE | Publiée | Salle 1 – L'éveil des machines | Zone : AI LAB | Période : 2006–2020 | Catégorie : Informatique",
      "Description : Une galerie documentaire.",
      "Artefacts associés : Terminal Tactile Capacitif (Génération 2007) ; Lame de Calcul Cloud & Grappe GPU (2012–2018)",
      "Documents associés : Aucun document associé dans la base.",
      "GALERIE | Publiée | La révolution numérique et mobile (2006–2020) | Zone : DIGITAL REVOLUTION | Période : 2006–2020 | Catégorie : Histoire Numérique",
      "Description : Ancienne galerie hors corpus.",
      "Artefacts associés : Ancien artefact",
      "Documents associés : Aucun document associé dans la base.",
      "GALERIE | En préparation | Archives quantiques et cryptographie post-humaine | Zone : AI LAB | Période : 2041–2046 | Catégorie : Physique & Calcul",
      "Description : Fiche de curation.",
      "Artefacts associés : Aucun artefact associé dans la base.",
      "Documents associés : Aucun document associé dans la base.",
      "GALERIE | Publiée | histoire d'info quantique | Zone : AI LAB | Période : 2026–2030 | Catégorie : Informatique",
      "Description : bla bla bla blaaa",
      "Artefacts associés : Aucun artefact associé dans la base.",
      "Documents associés : Aucun document associé dans la base.",
      "GALERIE | Publiée | Galerie vide | Zone : AI LAB | Période : 2041–2046 | Catégorie : Physique & Calcul",
      "Description : Galerie sans contenu.",
      "Artefacts associés : Aucun artefact associé dans la base.",
      "Documents associés : Aucun document associé dans la base.",
    ].join("\n");

    const fallback = buildMuseumInventoryFallback(inventory, "chunk-inventaire");
    expect(fallback?.answer).toContain("Salle 1 – L'éveil des machines");
    expect(fallback?.answer).toContain("Terminal Tactile Capacitif (Génération 2007)");
    expect(fallback?.answer).not.toContain("La révolution numérique et mobile");
    expect(fallback?.answer).not.toContain("histoire d'info quantique");
    expect(fallback?.answer).not.toContain("Archives quantiques et cryptographie post-humaine");
    expect(fallback?.answer).not.toContain("Galerie vide");
    expect(fallback?.answer).not.toContain("en préparation");
    expect(fallback?.source.chunkId).toBe("chunk-inventaire");
  });

  it("filtre les réponses écologiques sur les salles réellement concernées", () => {
    const inventory = [
      "GALERIE | Publiée | Salle 2 – Cap sur les étoiles | Zone : Salle 2 | Période : 2006–2045 | Catégorie : Spatial",
      "Description : Une salle consacrée à l'exploration spatiale.",
      "Artefacts associés : Artemis II — Réel",
      "Documents associés : Un document",
      "GALERIE | Publiée | Salle 8 – Climat, énergie et société | Zone : Salle 8 | Période : 2012–2044 | Catégorie : Écologie",
      "Description : Cette salle aborde la transition écologique et climatique.",
      "Artefacts associés : Une œuvre",
      "Documents associés : Un document",
    ].join("\n");

    const fallback = buildMuseumInventoryFallback(
      inventory,
      "chunk-inventaire",
      "Quelles expositions abordent la transition écologique ?"
    );

    expect(fallback?.answer).toContain("Salle 8 – Climat, énergie et société");
    expect(fallback?.answer).not.toContain("Salle 2 – Cap sur les étoiles");
    expect(fallback?.answer).not.toContain("9 publiées");
    expect(fallback?.answer).not.toContain(" — Réel");
  });

  it("ordonne les expositions disponibles selon le catalogue du musée", () => {
    const inventory = [
      "GALERIE | Publiée | Salle 3 – Le code du vivant | Zone : Salle 3 | Période : 2006–2044 | Catégorie : Sciences",
      "Description : Une salle.",
      "Artefacts associés : Une œuvre",
      "Documents associés : Un document",
      "GALERIE | Publiée | Salle 1 – L'éveil des machines | Zone : Salle 1 | Période : 2006–2045 | Catégorie : Intelligence artificielle",
      "Description : Une salle.",
      "Artefacts associés : Une œuvre",
      "Documents associés : Un document",
    ].join("\n");

    const fallback = buildMuseumInventoryFallback(
      inventory,
      "chunk-inventaire",
      "Quelles expositions sont disponibles ?"
    );

    expect(fallback?.answer.indexOf("Salle 1")).toBeLessThan(
      fallback?.answer.indexOf("Salle 3") ?? -1
    );
  });
});
