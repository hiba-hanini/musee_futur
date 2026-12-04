import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import {
  buildMuseumInventoryText,
  MUSEUM_INVENTORY_ID,
  MUSEUM_INVENTORY_TITLE,
} from "@/lib/museum/catalog";
import { getCorpusDocumentExternalId } from "@/lib/museum/corpus";
import { isCorpusExhibitionName } from "@/lib/museum/corpus";
import { getFrenchZoneLabel } from "@/lib/museum/presentation";
import {
  isRealityLabel,
  type RealityLabel,
} from "@/lib/museum/reality";

export interface MuseumInventoryFallback {
  answer: string;
  realityLabels: RealityLabel[];
  source: {
    chunkId: string;
    documentId: string;
    documentTitle: string;
    excerpt: string;
    realityLabel: RealityLabel;
  };
}

export function isMuseumContentQuestion(question: string): boolean {
  const normalized = question
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
  return /\b(musee|expositions?|galeries?|zones?|artefacts?|oeuvres?|collections?|archives?|salles?|eres?)\b/.test(
    normalized
  );
}

export function buildMuseumInventoryFallback(
  inventory: string,
  chunkId = "inventaire-musee"
): MuseumInventoryFallback | null {
  const lines = inventory.split(/\r?\n/);
  const galleryEntries: string[] = [];
  const citedLines: string[] = [];
  const realityLabels = new Set<RealityLabel>();
  let publishedCount = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.startsWith("GALERIE | ")) continue;

    const fields = line.split(" | ");
    const status = fields[1];
    const title = fields[2];
    const zone = line.match(/\| Zone : ([^|]+)/)?.[1]?.trim();
    const artifactsLine = lines[index + 2] ?? "";
    const documentsLine = lines[index + 3] ?? "";
    const artifactNames = artifactsLine
      .replace(/^Artefacts associés : /, "")
      .split(" ; ")
      .filter((name) => name && name !== "Aucun artefact associé dans la base.")
      .slice(0, 3);
    const documentNames = documentsLine
      .replace(/^Documents associés : /, "")
      .split(" ; ")
      .filter((name) => name && name !== "Aucun document associé dans la base.")

    if (
      !title ||
      status !== "Publiée" ||
      !isCorpusExhibitionName(title)
    ) {
      continue;
    }
    const hasDocuments =
      documentsLine.startsWith("Documents associés : ") &&
      !documentsLine.includes("Aucun document associé");
    if (artifactNames.length === 0 && !hasDocuments) continue;
    publishedCount += 1;
    for (const name of [...artifactNames, ...documentNames]) {
      const label = name.match(/ — (Réel|Fiction 2046|Statut à vérifier)$/)?.[1];
      if (isRealityLabel(label)) realityLabels.add(label);
    }

    galleryEntries.push(
      `- **${title}**${zone ? ` — zone ${getFrenchZoneLabel(zone)}` : ""}. ${
        artifactNames.length
          ? `Artefacts : ${artifactNames.join(", ")}.`
          : ""
      }`
    );
    citedLines.push(line, lines[index + 1] ?? "", artifactsLine, documentsLine);
  }

  if (galleryEntries.length === 0) return null;

  const statusSummary = `${publishedCount} publiée${publishedCount > 1 ? "s" : ""}`;
  const responseRealityLabels = Array.from(realityLabels);
  if (responseRealityLabels.length === 0) {
    responseRealityLabels.push("Statut à vérifier");
  }

  return {
    answer: `Le catalogue du musée répertorie ${statusSummary} :\n\n${galleryEntries.join("\n")}`,
    realityLabels: responseRealityLabels,
    source: {
      chunkId,
      documentId: MUSEUM_INVENTORY_ID,
      documentTitle: MUSEUM_INVENTORY_TITLE,
      excerpt: citedLines.join("\n").slice(0, 1200),
      realityLabel: "Statut à vérifier",
    },
  };
}

export async function getMuseumInventoryFallback(): Promise<MuseumInventoryFallback | null> {
  const supabase = createServiceRoleSupabaseClient();
  const [
    { data: exhibitions, error: exhibitionsError },
    { data: artifacts, error: artifactsError },
    { data: milestones, error: milestonesError },
    { data: documents, error: documentsError },
    { data: chunks, error: chunksError },
  ] = await Promise.all([
    supabase
      .from("exhibitions")
      .select("id, title, slug, description, category, status, era_start, era_end, zone_code, is_speculative"),
    supabase
      .from("artifacts")
      .select("id, title, description, category, historical_period, exhibition_id, metadata"),
    supabase
      .from("timeline_milestones")
      .select("period_code, title, subtitle, narrative, year_start, year_end, is_speculative, innovations")
      .order("sort_order", { ascending: true }),
    supabase
      .from("documents")
      .select("id, title, description, file_type, exhibition_id, artifact_id, content")
      .neq("id", MUSEUM_INVENTORY_ID),
    supabase
      .from("document_chunks")
      .select("id, document_id, metadata")
      .order("chunk_index", { ascending: true }),
  ]);

  if (exhibitionsError) {
    throw new Error(`Impossible de lire les galeries du musée : ${exhibitionsError.message}`);
  }
  if (artifactsError) {
    throw new Error(`Impossible de lire les œuvres du musée : ${artifactsError.message}`);
  }
  if (milestonesError) {
    throw new Error(`Impossible de lire la chronologie du musée : ${milestonesError.message}`);
  }
  if (documentsError) {
    throw new Error(`Impossible de lire les archives du musée : ${documentsError.message}`);
  }
  if (chunksError) {
    throw new Error(`Impossible de vérifier les identifiants des archives : ${chunksError.message}`);
  }

  const externalIdByDocument = new Map<string, string>();
  for (const chunk of chunks ?? []) {
    const externalId = getCorpusDocumentExternalId(
      undefined,
      undefined,
      chunk.metadata?.document_external_id
    );
    if (externalId) externalIdByDocument.set(chunk.document_id, externalId);
  }

  const inventory = buildMuseumInventoryText({
    exhibitions: exhibitions ?? [],
    artifacts: artifacts ?? [],
    milestones: milestones ?? [],
    documents: (documents ?? []).map((document) => ({
      ...document,
      corpus_external_id:
        externalIdByDocument.get(document.id) ??
        getCorpusDocumentExternalId(document.title, document.content),
    })),
  });
  const sourceChunk = chunks?.find(
    (chunk) => chunk.document_id === MUSEUM_INVENTORY_ID
  );
  return buildMuseumInventoryFallback(inventory, sourceChunk?.id);
}
