import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadEnvConfig } from "@next/env";
import { buildMuseumInventoryText, MUSEUM_INVENTORY_ID, MUSEUM_INVENTORY_TITLE } from "@/lib/museum/catalog";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { generateChunkEmbeddings } from "@/lib/rag";

loadEnvConfig(process.cwd());

async function ingestMuseumInventory() {
  const supabase = createServiceRoleSupabaseClient();
  const [
    { data: exhibitions, error: exhibitionsError },
    { data: artifacts, error: artifactsError },
    { data: milestones, error: milestonesError },
    { data: documents, error: documentsError },
  ] = await Promise.all([
    supabase
      .from("exhibitions")
      .select("id, title, slug, description, category, status, era_start, era_end, zone_code, is_speculative")
      .order("era_start", { ascending: true })
      .order("title", { ascending: true }),
    supabase
      .from("artifacts")
      .select("id, title, description, category, historical_period, exhibition_id")
      .order("created_at", { ascending: true }),
    supabase
      .from("timeline_milestones")
      .select("period_code, title, subtitle, narrative, year_start, year_end, is_speculative, innovations")
      .order("sort_order", { ascending: true }),
    supabase
      .from("documents")
      .select("id, title, description, file_type, exhibition_id, artifact_id")
      .neq("id", MUSEUM_INVENTORY_ID)
      .order("created_at", { ascending: true }),
  ]);

  if (exhibitionsError) throw new Error(`Chargement des galeries impossible : ${exhibitionsError.message}`);
  if (artifactsError) throw new Error(`Chargement des artefacts impossible : ${artifactsError.message}`);
  if (milestonesError) throw new Error(`Chargement des ères impossible : ${milestonesError.message}`);
  if (documentsError) throw new Error(`Chargement des archives impossible : ${documentsError.message}`);

  const inventory = buildMuseumInventoryText({
    exhibitions: exhibitions ?? [],
    artifacts: artifacts ?? [],
    milestones: milestones ?? [],
    documents: documents ?? [],
  });
  const publicFilePath = path.join(process.cwd(), "public", "documents", "inventaire-musee.txt");
  await mkdir(path.dirname(publicFilePath), { recursive: true });
  await writeFile(publicFilePath, `${inventory}\n`, "utf8");

  const associatedExhibition = exhibitions?.find((exhibition) => exhibition.status === "published");
  if (!associatedExhibition) throw new Error("Aucune galerie publiée pour associer l'inventaire.");

  const { error: upsertError } = await supabase.from("documents").upsert(
    {
      id: MUSEUM_INVENTORY_ID,
      exhibition_id: associatedExhibition.id,
      artifact_id: null,
      title: MUSEUM_INVENTORY_TITLE,
      description: "Inventaire des galeries, artefacts, ères chronologiques et archives du musée, généré depuis les données Supabase.",
      file_url: "/documents/inventaire-musee.txt",
      file_type: "txt",
      content: inventory,
      processing_status: "uploaded",
    },
    { onConflict: "id" }
  );
  if (upsertError) throw new Error(`Enregistrement de l'inventaire impossible : ${upsertError.message}`);

  const chunkCount = await generateChunkEmbeddings(MUSEUM_INVENTORY_ID);
  console.log(
    `Inventaire indexé : ${exhibitions?.length ?? 0} galeries, ${artifacts?.length ?? 0} artefacts, ${milestones?.length ?? 0} ères, ${documents?.length ?? 0} archives ; ${chunkCount} chunks Gemini.`
  );
}

ingestMuseumInventory().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
