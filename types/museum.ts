import type {
  Database,
  DocumentFileType,
  DocumentProcessingStatus,
  ExhibitionStatus,
  Json,
} from "./database";

export type Exhibition = Database["public"]["Tables"]["exhibitions"]["Row"];
export type ExhibitionInsert = Database["public"]["Tables"]["exhibitions"]["Insert"];
export type ExhibitionUpdate = Database["public"]["Tables"]["exhibitions"]["Update"];

export type Artifact = Database["public"]["Tables"]["artifacts"]["Row"];
export type ArtifactInsert = Database["public"]["Tables"]["artifacts"]["Insert"];
export type ArtifactUpdate = Database["public"]["Tables"]["artifacts"]["Update"];

export type MuseumDocument = Database["public"]["Tables"]["documents"]["Row"];
export type MuseumDocumentInsert = Database["public"]["Tables"]["documents"]["Insert"];
export type MuseumDocumentUpdate = Database["public"]["Tables"]["documents"]["Update"];

export type DocumentChunk = Database["public"]["Tables"]["document_chunks"]["Row"];

export type TimelineMilestone =
  Database["public"]["Tables"]["timeline_milestones"]["Row"];

export interface ExhibitionWithCounts extends Exhibition {
  artifact_count: number;
  document_count: number;
}

export interface ExhibitionWorldNode extends ExhibitionWithCounts {
  artifacts: Artifact[];
  documents: MuseumDocument[];
}

export interface TimelineChapter {
  milestone: TimelineMilestone;
  innovationsList: string[];
  exhibitions: ExhibitionWithCounts[];
  artifacts: Artifact[];
  documents: MuseumDocument[];
}

export interface ExhibitionDetail extends Exhibition {
  artifacts: Artifact[];
  documents: MuseumDocument[];
}

export interface ArtifactWithExhibition extends Artifact {
  exhibition: Pick<Exhibition, "id" | "title" | "slug" | "status" | "category">;
}

export interface ArtifactDetail extends Artifact {
  exhibition: Exhibition;
  documents: MuseumDocument[];
}

export interface MuseumDocumentWithRelations extends MuseumDocument {
  exhibition: Pick<Exhibition, "id" | "title" | "slug"> | null;
  artifact: Pick<Artifact, "id" | "title" | "exhibition_id"> | null;
}

export interface ActionResult<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export type {
  DocumentFileType,
  DocumentProcessingStatus,
  ExhibitionStatus,
  Json,
};
