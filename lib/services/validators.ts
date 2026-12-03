import { z } from "zod";
import { slugify } from "@/lib/utils";
import type { Json } from "@/types/database";

export const EXHIBITION_STATUSES = ["draft", "published", "archived"] as const;
export const DOCUMENT_FILE_TYPES = ["pdf", "txt", "docx"] as const;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_DOCUMENT_MIME_TYPES = [
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 Mo
export const MAX_DOCUMENT_SIZE_BYTES = 20 * 1024 * 1024; // 20 Mo

const urlOrLocalPathSchema = z
  .string()
  .trim()
  .min(1, "L'URL de l'image est requise.")
  .refine(
    (val) =>
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://"),
    "L'URL doit commencer par '/', 'https://' ou 'http://'."
  );

export const MUSEUM_ZONES = [
  "DIGITAL REVOLUTION",
  "AI LAB",
  "HUMANITY & TECHNOLOGY",
  "SPACE EXPLORATION",
  "FUTURE CIVILIZATIONS",
  "TOMORROW'S WORLD",
] as const;

export const exhibitionSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Le titre doit contenir au moins 2 caractères.")
      .max(160, "Le titre ne peut pas dépasser 160 caractères."),
    slug: z
      .string()
      .trim()
      .optional()
      .transform((val) => (val ? slugify(val) : ""))
      .refine(
        (val) => val === "" || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(val),
        "Le slug ne doit contenir que des lettres minuscules, chiffres et tirets."
      ),
    description: z
      .string()
      .trim()
      .min(10, "La description doit contenir au moins 10 caractères.")
      .max(5000, "La description est trop longue."),
    cover_image_url: urlOrLocalPathSchema,
    category: z
      .string()
      .trim()
      .min(2, "La catégorie est requise.")
      .max(80, "La catégorie ne peut pas dépasser 80 caractères."),
    status: z.enum(EXHIBITION_STATUSES).default("draft"),
    era_start: z.coerce.number().int().min(2006).max(2046).default(2026),
    era_end: z.coerce.number().int().min(2006).max(2046).default(2030),
    zone_code: z.string().trim().min(2).max(60).default("AI LAB"),
    is_speculative: z.boolean().default(true),
    map_x: z.coerce.number().int().min(5).max(95).default(50),
    map_y: z.coerce.number().int().min(5).max(95).default(50),
  })
  .refine((data) => data.era_end >= data.era_start, {
    message: "L'année de fin doit être supérieure ou égale à l'année de début.",
    path: ["era_end"],
  });

export const artifactSchema = z.object({
  exhibition_id: z.string().uuid("Identifiant d'exposition invalide."),
  title: z
    .string()
    .trim()
    .min(2, "Le titre de l'œuvre doit contenir au moins 2 caractères.")
    .max(160, "Le titre ne peut pas dépasser 160 caractères."),
  description: z
    .string()
    .trim()
    .min(10, "La description doit contenir au moins 10 caractères.")
    .max(8000, "La description est trop longue."),
  category: z
    .string()
    .trim()
    .min(2, "La catégorie est requise.")
    .max(80, "La catégorie ne peut pas dépasser 80 caractères."),
  historical_period: z
    .string()
    .trim()
    .min(2, "La période historique ou prospective est requise.")
    .max(120, "La période est trop longue."),
  image_url: urlOrLocalPathSchema,
  metadata: z.record(z.string(), z.unknown()).default({}),
});

const nullableUuidSchema = (message: string) =>
  z.preprocess(
    (val) => (typeof val === "string" && val.trim() === "" ? null : val),
    z.string().uuid(message).nullable().optional().transform((v) => v ?? null)
  );

export const documentMetadataSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(2, "Le titre du document doit contenir au moins 2 caractères.")
      .max(180, "Le titre ne peut pas dépasser 180 caractères."),
    description: z
      .string()
      .trim()
      .max(2000, "La description ne peut pas dépasser 2000 caractères.")
      .default(""),
    exhibition_id: nullableUuidSchema("Identifiant d'exposition invalide."),
    artifact_id: nullableUuidSchema("Identifiant d'œuvre invalide."),
  })
  .refine((data) => Boolean(data.exhibition_id || data.artifact_id), {
    message:
      "Le document doit être associé à une exposition, à une œuvre, ou aux deux.",
    path: ["exhibition_id"],
  });

export function parseMetadataJson(raw: string): Record<string, Json> {
  const trimmed = raw.trim();
  if (!trimmed) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error("Les métadonnées doivent être un objet JSON valide.");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Les métadonnées JSON doivent représenter un objet (clé/valeur).");
  }
  return parsed as Record<string, Json>;
}

export function resolveDocumentFileType(file: File): "pdf" | "txt" | "docx" {
  const lowerName = file.name.toLowerCase();
  if (file.type === "application/pdf" || lowerName.endsWith(".pdf")) {
    return "pdf";
  }
  if (file.type === "text/plain" || lowerName.endsWith(".txt")) {
    return "txt";
  }
  if (
    file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    lowerName.endsWith(".docx")
  ) {
    return "docx";
  }
  throw new Error("Format non supporté : seuls les fichiers PDF, DOCX et TXT sont acceptés.");
}

export function validateDocumentFile(file: File): "pdf" | "txt" | "docx" {
  if (!file || file.size === 0) {
    throw new Error("Veuillez sélectionner un fichier non vide.");
  }
  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    throw new Error("Le fichier dépasse la taille maximale autorisée (20 Mo).");
  }
  return resolveDocumentFileType(file);
}

export function validateImageFile(file: File): void {
  if (!file || file.size === 0) {
    throw new Error("Veuillez sélectionner une image non vide.");
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error("L'image dépasse la taille maximale autorisée (10 Mo).");
  }
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    throw new Error(
      "Format d'image non supporté. Utilisez JPEG, PNG, WebP ou AVIF."
    );
  }
}
