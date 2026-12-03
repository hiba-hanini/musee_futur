import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import {
  MUSEUM_INVENTORY_ID,
  MUSEUM_INVENTORY_TITLE,
} from "@/lib/museum/catalog";
import { getFrenchZoneLabel } from "@/lib/museum/presentation";

export interface MuseumInventoryFallback {
  answer: string;
  source: {
    chunkId: string;
    documentId: string;
    documentTitle: string;
    excerpt: string;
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
  let publishedCount = 0;
  let preparationCount = 0;

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.startsWith("GALERIE | ")) continue;

    const fields = line.split(" | ");
    const status = fields[1];
    const title = fields[2];
    const zone = line.match(/\| Zone : ([^|]+)/)?.[1]?.trim();
    const artifactsLine = lines[index + 2] ?? "";
    const artifactNames = artifactsLine
      .replace(/^Artefacts associés : /, "")
      .split(" ; ")
      .filter((name) => name && name !== "Aucun artefact associé dans la base.")
      .slice(0, 3);

    if (!title || !status) continue;
    if (status === "Publiée") publishedCount += 1;
    if (status === "En préparation") preparationCount += 1;

    galleryEntries.push(
      `- **${title}**${zone ? ` — zone ${getFrenchZoneLabel(zone)}` : ""} (${status.toLowerCase()}). ${
        artifactNames.length
          ? `Artefacts : ${artifactNames.join(", ")}.`
          : "Aucun artefact n'est encore associé."
      }`
    );
    citedLines.push(line, lines[index + 1] ?? "", artifactsLine);
  }

  if (galleryEntries.length === 0) return null;

  const statusSummary = [
    publishedCount ? `${publishedCount} publiée${publishedCount > 1 ? "s" : ""}` : "",
    preparationCount
      ? `${preparationCount} en préparation`
      : "",
  ]
    .filter(Boolean)
    .join(" et ");

  return {
    answer: `Le catalogue du musée répertorie ${statusSummary} :\n\n${galleryEntries.join("\n")}`,
    source: {
      chunkId,
      documentId: MUSEUM_INVENTORY_ID,
      documentTitle: MUSEUM_INVENTORY_TITLE,
      excerpt: citedLines.join("\n").slice(0, 1200),
    },
  };
}

export async function getMuseumInventoryFallback(): Promise<MuseumInventoryFallback | null> {
  const supabase = createServiceRoleSupabaseClient();
  const [{ data: document, error: documentError }, { data: chunks, error: chunksError }] =
    await Promise.all([
      supabase
        .from("documents")
        .select("id, content")
        .eq("id", MUSEUM_INVENTORY_ID)
        .maybeSingle(),
      supabase
        .from("document_chunks")
        .select("id, content")
        .eq("document_id", MUSEUM_INVENTORY_ID)
        .order("chunk_index", { ascending: true }),
    ]);

  if (documentError) {
    throw new Error(`Impossible de lire l'inventaire du musée : ${documentError.message}`);
  }
  if (chunksError) {
    throw new Error(`Impossible de lire les sources de l'inventaire : ${chunksError.message}`);
  }
  if (!document?.content) return null;

  const sourceChunk = chunks?.find((chunk) => chunk.content.includes("GALERIE | "));
  return buildMuseumInventoryFallback(document.content, sourceChunk?.id);
}
