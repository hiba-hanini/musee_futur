import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import type { Artifact, Exhibition } from "@/types/museum";

export interface MuseumHomeGallery extends Pick<
  Exhibition,
  | "id"
  | "title"
  | "slug"
  | "description"
  | "cover_image_url"
  | "category"
  | "status"
  | "era_start"
  | "era_end"
  | "zone_code"
> {
  artifacts: Pick<Artifact, "id" | "title" | "image_url" | "historical_period">[];
}

export async function getMuseumHomeGalleries(): Promise<MuseumHomeGallery[]> {
  const supabase = createServiceRoleSupabaseClient();
  const [exhibitionsResult, artifactsResult] = await Promise.all([
    supabase
      .from("exhibitions")
      .select(
        "id, title, slug, description, cover_image_url, category, status, era_start, era_end, zone_code"
      )
      .order("era_start", { ascending: true })
      .order("title", { ascending: true }),
    supabase
      .from("artifacts")
      .select("id, title, image_url, historical_period, exhibition_id")
      .order("created_at", { ascending: true }),
  ]);

  if (exhibitionsResult.error) {
    throw new Error(`Impossible de charger les galeries : ${exhibitionsResult.error.message}`);
  }
  if (artifactsResult.error) {
    throw new Error(`Impossible de charger les artefacts : ${artifactsResult.error.message}`);
  }

  return (exhibitionsResult.data ?? []).map((exhibition) => ({
    ...exhibition,
    artifacts: (artifactsResult.data ?? [])
      .filter((artifact) => artifact.exhibition_id === exhibition.id)
      .slice(0, 3),
  }));
}
