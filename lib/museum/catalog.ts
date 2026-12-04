import type { Artifact, Exhibition, MuseumDocument, TimelineMilestone } from "@/types/museum";
import {
  getCorpusDocumentExternalId,
  getCorpusExhibitionOrder,
  isCorpusArtifactExternalId,
  isCorpusDocumentExternalId,
  isCorpusExhibitionName,
} from "@/lib/museum/corpus";
import {
  getDocumentDisplayTitle,
  getRealityLabel,
  getRealityLabelFromDocument,
} from "@/lib/museum/reality";

export const MUSEUM_INVENTORY_ID = "33333333-3333-4333-8333-333333333999";
export const MUSEUM_INVENTORY_TITLE = "Inventaire des galeries, collections et archives";

export interface MuseumInventoryData {
  exhibitions: Pick<
    Exhibition,
    | "id"
    | "title"
    | "slug"
    | "description"
    | "category"
    | "status"
    | "era_start"
    | "era_end"
    | "zone_code"
    | "is_speculative"
  >[];
  artifacts: Pick<
    Artifact,
    | "id"
    | "title"
    | "description"
    | "category"
    | "historical_period"
    | "exhibition_id"
    | "metadata"
  >[];
  milestones: Pick<
    TimelineMilestone,
    | "period_code"
    | "title"
    | "subtitle"
    | "narrative"
    | "year_start"
    | "year_end"
    | "is_speculative"
    | "innovations"
  >[];
  documents: Array<
    Pick<
      MuseumDocument,
      | "title"
      | "description"
      | "file_type"
      | "exhibition_id"
      | "artifact_id"
      | "content"
    > & { corpus_external_id?: string | null }
  >;
}

export function buildMuseumInventoryText(data: MuseumInventoryData): string {
  const corpusArtifacts = data.artifacts.filter((artifact) =>
    isCorpusArtifactExternalId(artifact.metadata?.corpus_external_id)
  );
  const corpusDocuments = data.documents.filter((document) =>
    isCorpusDocumentExternalId(
      getCorpusDocumentExternalId(
        document.title,
        document.content,
        document.corpus_external_id
      )
    )
  );
  const artifactsById = new Map(corpusArtifacts.map((artifact) => [artifact.id, artifact]));
  const exhibitionsById = new Map(
    data.exhibitions.map((exhibition) => [exhibition.id, exhibition])
  );
  const publishedExhibitions = data.exhibitions
    .filter((exhibition) => {
      if (
        exhibition.status !== "published" ||
        !isCorpusExhibitionName(exhibition.title)
      ) {
        return false;
      }
      const artifactIds = new Set(
        corpusArtifacts
          .filter((artifact) => artifact.exhibition_id === exhibition.id)
          .map((artifact) => artifact.id)
      );
      return (
        artifactIds.size > 0 ||
        corpusDocuments.some(
          (document) =>
            document.exhibition_id === exhibition.id ||
            (document.artifact_id !== null && artifactIds.has(document.artifact_id))
        )
      );
    })
    .sort(
      (left, right) =>
        getCorpusExhibitionOrder(left.title) -
        getCorpusExhibitionOrder(right.title)
    );
  const publishedExhibitionIds = new Set(publishedExhibitions.map(({ id }) => id));
  const publishedArtifactIds = new Set(
    corpusArtifacts
      .filter((artifact) => publishedExhibitionIds.has(artifact.exhibition_id))
      .map((artifact) => artifact.id)
  );
  const publishedDocuments = corpusDocuments.filter(
    (document) =>
      publishedExhibitionIds.has(document.exhibition_id ?? "") ||
      (document.artifact_id !== null && publishedArtifactIds.has(document.artifact_id))
  );
  const sections = [
    "# Inventaire du Musée du Futur — 2006–2046",
    "Inventaire public construit depuis les fiches publiées du musée. Les périodes futures sont des scénarios spéculatifs.",
    "",
    "## Galeries et zones",
    ...publishedExhibitions.map((exhibition) => {
      const artifacts = corpusArtifacts.filter((artifact) => {
        return artifact.exhibition_id === exhibition.id;
      });
      const artifactIds = new Set(artifacts.map((artifact) => artifact.id));
      const documents = corpusDocuments.filter(
        (document) =>
          document.exhibition_id === exhibition.id ||
          (document.artifact_id !== null && artifactIds.has(document.artifact_id))
      );
      const artifactNames = artifacts.map((artifact) => {
        const status =
          artifact.metadata?.status ?? artifact.metadata?.statut_corpus;
        return `${artifact.title} — ${getRealityLabel(status)}`;
      });
      return [
        `GALERIE | Publiée | ${exhibition.title} | Zone : ${exhibition.zone_code} | Période : ${exhibition.era_start}–${exhibition.era_end} | Catégorie : ${exhibition.category}`,
        `Description : ${exhibition.description}`,
        `Artefacts associés : ${artifactNames.length ? artifactNames.join(" ; ") : "Aucun artefact associé dans la base."}`,
        `Documents associés : ${documents.length ? documents.map((document) => `${document.title} — ${getRealityLabelFromDocument(document.title, document.content, document.corpus_external_id)}`).join(" ; ") : "Aucun document associé dans la base."}`,
      ].join("\n");
    }),
    "",
    "## Artefacts",
    ...corpusArtifacts
      .filter((artifact) => publishedExhibitionIds.has(artifact.exhibition_id))
      .map((artifact) => {
        const exhibition = exhibitionsById.get(artifact.exhibition_id);
        const status =
          artifact.metadata?.status ?? artifact.metadata?.statut_corpus;
        return `ARTEFACT | ${artifact.title} | Réalité : ${getRealityLabel(status)} | Galerie : ${exhibition?.title ?? "Galerie non identifiée"} | Zone : ${exhibition?.zone_code ?? "Non renseignée"} | Période : ${artifact.historical_period} | Catégorie : ${artifact.category} | Description : ${artifact.description}`;
      }),
    "",
    "## Ères chronologiques",
    ...data.milestones.map(
      (milestone) =>
        `ÈRE | ${milestone.period_code} | ${milestone.year_start}–${milestone.year_end} | ${milestone.title} | ${milestone.is_speculative ? "Scénario spéculatif" : "Fait documenté"} | ${milestone.subtitle} | ${milestone.narrative} | Innovations : ${Array.isArray(milestone.innovations) ? milestone.innovations.map(String).join(" ; ") : ""}`
    ),
    "",
    "## Archives documentaires disponibles",
    ...publishedDocuments.map((document) => {
      const artifact = document.artifact_id
        ? artifactsById.get(document.artifact_id)
        : undefined;
      const exhibition =
        exhibitionsById.get(document.exhibition_id ?? "") ??
        (artifact ? exhibitionsById.get(artifact.exhibition_id) : undefined);
      const realityLabel = getRealityLabelFromDocument(
        document.title,
        document.content,
        document.corpus_external_id
      );
      return `ARCHIVE | ${getDocumentDisplayTitle(document.title, realityLabel)} | Réalité : ${realityLabel} | Galerie : ${exhibition?.title ?? "Galerie associée à un artefact"} | Format : ${document.file_type.toUpperCase()} | Description : ${document.description}`;
    }),
  ];

  return sections.join("\n");
}
