import { getCorpusDocumentExternalId } from "@/lib/museum/corpus";

export type RealityLabel = "Réel" | "Fiction 2046" | "Statut à vérifier";

export function isRealityLabel(value: unknown): value is RealityLabel {
  return (
    value === "Réel" ||
    value === "Fiction 2046" ||
    value === "Statut à vérifier"
  );
}

export function getDocumentDisplayTitle(
  title: string,
  realityLabel: RealityLabel
): string {
  return realityLabel === "Fiction 2046"
    ? title.replace(/\s+\([^()]*\)\s*$/, "").trim()
    : title;
}

export function getRealityLabel(status: unknown): RealityLabel {
  if (typeof status !== "string") return "Statut à vérifier";

  const normalized = status.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  if (
    normalized.includes("imaginaire") ||
    normalized.includes("fiction") ||
    normalized.includes("prevision")
  ) {
    return "Fiction 2046";
  }
  if (normalized.includes("reel")) return "Réel";
  return "Statut à vérifier";
}

export function getRealityLabelFromDocumentContent(
  content: string | null | undefined
): RealityLabel {
  const match = content?.match(
    /^Statut de réalité\s*:\s*(Réel|Fiction 2046|Statut à vérifier)\s*$/im
  );
  return match?.[1] === "Réel" || match?.[1] === "Fiction 2046"
    ? match[1]
    : "Statut à vérifier";
}

export function getRealityLabelFromDocument(
  title: string | null | undefined,
  content: string | null | undefined,
  externalId?: unknown
): RealityLabel {
  const corpusDocumentId = getCorpusDocumentExternalId(
    title,
    content,
    externalId
  );
  if (corpusDocumentId) {
    return getRealityLabelFromChunkMetadata({
      document_external_id: corpusDocumentId,
    });
  }
  return getRealityLabelFromDocumentContent(content);
}

export function getRealityLabelFromChunkMetadata(
  metadata: Record<string, unknown> | null | undefined
): RealityLabel {
  const externalId = metadata?.document_external_id;
  if (typeof externalId === "string" && /^D\d+$/.test(externalId)) {
    const documentNumber = Number(externalId.slice(1));
    if (documentNumber >= 1 && documentNumber <= 103) return "Réel";
    if (documentNumber >= 104 && documentNumber <= 148) return "Fiction 2046";
  }

  const directLabel = metadata?.reality_label;
  if (isRealityLabel(directLabel) && directLabel !== "Statut à vérifier") {
    return directLabel;
  }

  return "Statut à vérifier";
}

export function getRealityDetail(status: unknown): string | null {
  if (
    typeof status === "string" &&
    status.toLowerCase().includes("prévision officielle")
  ) {
    return "Prévision officielle non réalisée";
  }
  return null;
}

export function getRealityBadgeVariant(
  label: RealityLabel
): "emerald" | "amber" | "slate" {
  if (label === "Réel") return "emerald";
  if (label === "Fiction 2046") return "amber";
  return "slate";
}
