import type { Artifact, Exhibition, MuseumDocument, TimelineMilestone } from "@/types/museum";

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
    "id" | "title" | "description" | "category" | "historical_period" | "exhibition_id"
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
  documents: Pick<
    MuseumDocument,
    "title" | "description" | "file_type" | "exhibition_id" | "artifact_id"
  >[];
}

export function buildMuseumInventoryText(data: MuseumInventoryData): string {
  const exhibitionsById = new Map(
    data.exhibitions.map((exhibition) => [exhibition.id, exhibition])
  );
  const artifactsById = new Map(data.artifacts.map((artifact) => [artifact.id, artifact]));
  const sections = [
    "# Inventaire du Musée du Futur — 2006–2046",
    "Inventaire factuel construit depuis les fiches Supabase du musée. Les fiches en brouillon sont signalées comme en préparation. Les périodes futures sont des scénarios spéculatifs.",
    "",
    "## Galeries et zones",
    ...data.exhibitions.map((exhibition) => {
      const artifacts = data.artifacts.filter((artifact) => {
        return artifact.exhibition_id === exhibition.id;
      });
      return [
        `GALERIE | ${exhibition.status === "published" ? "Publiée" : exhibition.status === "draft" ? "En préparation" : "Archivée"} | ${exhibition.title} | Zone : ${exhibition.zone_code} | Période : ${exhibition.era_start}–${exhibition.era_end} | Catégorie : ${exhibition.category}`,
        `Description : ${exhibition.description}`,
        `Artefacts associés : ${artifacts.length ? artifacts.map((artifact) => artifact.title).join(" ; ") : "Aucun artefact associé dans la base."}`,
      ].join("\n");
    }),
    "",
    "## Artefacts",
    ...data.artifacts.map((artifact) => {
      const exhibition = exhibitionsById.get(artifact.exhibition_id);
      return `ARTEFACT | ${artifact.title} | Galerie : ${exhibition?.title ?? "Galerie non identifiée"} | Zone : ${exhibition?.zone_code ?? "Non renseignée"} | Période : ${artifact.historical_period} | Catégorie : ${artifact.category} | Description : ${artifact.description}`;
    }),
    "",
    "## Ères chronologiques",
    ...data.milestones.map(
      (milestone) =>
        `ÈRE | ${milestone.period_code} | ${milestone.year_start}–${milestone.year_end} | ${milestone.title} | ${milestone.is_speculative ? "Scénario spéculatif" : "Fait documenté"} | ${milestone.subtitle} | ${milestone.narrative} | Innovations : ${Array.isArray(milestone.innovations) ? milestone.innovations.map(String).join(" ; ") : ""}`
    ),
    "",
    "## Archives documentaires disponibles",
    ...data.documents.map((document) => {
      const artifact = document.artifact_id
        ? artifactsById.get(document.artifact_id)
        : undefined;
      const exhibition =
        exhibitionsById.get(document.exhibition_id ?? "") ??
        (artifact ? exhibitionsById.get(artifact.exhibition_id) : undefined);
      return `ARCHIVE | ${document.title} | Galerie : ${exhibition?.title ?? "Galerie associée à un artefact"} | Format : ${document.file_type.toUpperCase()} | Description : ${document.description}`;
    }),
  ];

  return sections.join("\n");
}
