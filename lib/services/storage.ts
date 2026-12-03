import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";
import { validateDocumentFile, validateImageFile } from "./validators";

export const MEDIA_BUCKET = "museum-media";
export const DOCUMENTS_BUCKET = "museum-documents";

function buildSafeStoragePath(prefix: string, originalName: string, fallbackExt: string) {
  const parts = originalName.split(".");
  const rawExt = parts.length > 1 ? parts.pop()?.toLowerCase() ?? fallbackExt : fallbackExt;
  const safeExt = rawExt.replace(/[^a-z0-9]/g, "") || fallbackExt;
  const baseName = slugify(parts.join(".")) || "fichier";
  const uniqueId = crypto.randomUUID().slice(0, 8);
  return `${prefix}/${Date.now()}-${uniqueId}-${baseName}.${safeExt}`;
}

export async function uploadMuseumImage(
  file: File,
  folder: "exhibitions" | "artifacts"
): Promise<string> {
  validateImageFile(file);

  const supabase = await createServerSupabaseClient();
  const objectPath = buildSafeStoragePath(folder, file.name, "png");
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(objectPath, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(`Échec de l'upload de l'image : ${error.message}`);
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(objectPath);
  return data.publicUrl;
}

export async function uploadMuseumDocumentFile(
  file: File
): Promise<{ publicUrl: string; storagePath: string; fileType: "pdf" | "txt" | "docx" }> {
  const fileType = validateDocumentFile(file);

  const supabase = await createServerSupabaseClient();
  const objectPath = buildSafeStoragePath("corpus", file.name, fileType);
  const buffer = Buffer.from(await file.arrayBuffer());
  const contentType =
    fileType === "pdf"
      ? "application/pdf"
      : fileType === "docx"
        ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        : "text/plain";

  const { error } = await supabase.storage
    .from(DOCUMENTS_BUCKET)
    .upload(objectPath, buffer, {
      contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Échec de l'upload du document : ${error.message}`);
  }

  const { data } = supabase.storage.from(DOCUMENTS_BUCKET).getPublicUrl(objectPath);
  return {
    publicUrl: data.publicUrl,
    storagePath: objectPath,
    fileType,
  };
}

export function extractStoragePathFromPublicUrl(
  publicUrl: string,
  bucket: string
): string | null {
  const marker = `/storage/v1/object/public/${bucket}/`;
  const index = publicUrl.indexOf(marker);
  if (index === -1) return null;
  return decodeURIComponent(publicUrl.slice(index + marker.length));
}

export async function deleteStorageObjectByUrl(
  publicUrl: string,
  bucket: string
): Promise<void> {
  const path = extractStoragePathFromPublicUrl(publicUrl, bucket);
  if (!path) return;

  const supabase = await createServerSupabaseClient();
  await supabase.storage.from(bucket).remove([path]);
}
