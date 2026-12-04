import type { MuseumDocument } from "@/types/museum";
import {
  getRealityLabelFromChunkMetadata,
  getRealityLabelFromDocument,
  type RealityLabel,
} from "@/lib/museum/reality";
import { getCorpusDocumentExternalId } from "@/lib/museum/corpus";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";

export type RealityLabeledDocument = MuseumDocument & {
  reality_label: RealityLabel;
  corpus_external_id: string;
};

export async function getCorpusDocumentsWithRealityLabels(
  documents: MuseumDocument[]
): Promise<RealityLabeledDocument[]> {
  if (documents.length === 0) return [];

  const documentIds = Array.from(new Set(documents.map(({ id }) => id)));
  const supabase = createServiceRoleSupabaseClient();
  const { data: chunks, error } = await supabase
    .from("document_chunks")
    .select("document_id, metadata")
    .in("document_id", documentIds)
    .order("chunk_index", { ascending: true });

  if (error) {
    throw new Error(`Impossible de charger les statuts des documents : ${error.message}`);
  }

  const externalIdByDocument = new Map<string, string>();
  const realityByDocument = new Map<string, RealityLabel>();
  for (const chunk of chunks ?? []) {
    const externalId = getCorpusDocumentExternalId(
      undefined,
      undefined,
      chunk.metadata?.document_external_id
    );
    if (!externalId) continue;

    externalIdByDocument.set(chunk.document_id, externalId);
    if (!realityByDocument.has(chunk.document_id)) {
      realityByDocument.set(
        chunk.document_id,
        getRealityLabelFromChunkMetadata(chunk.metadata)
      );
    }
  }

  return documents.flatMap((document) => {
    const externalId =
      externalIdByDocument.get(document.id) ??
      getCorpusDocumentExternalId(document.title, document.content);
    if (!externalId) return [];

    return [{
      ...document,
      corpus_external_id: externalId,
      reality_label:
        realityByDocument.get(document.id) ??
        getRealityLabelFromDocument(document.title, document.content, externalId),
    }];
  });
}
