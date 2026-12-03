import type { DocumentFileType, DocumentProcessingStatus, Json } from "@/types/database";

export type PipelineStageStatus = "implemented" | "planned_next_version";

export interface DocumentPipelineStage {
  step: number;
  id:
    | "upload"
    | "storage"
    | "text_extraction"
    | "chunking"
    | "chunk_persistence";
  label: string;
  description: string;
  status: PipelineStageStatus;
}

export interface UploadedDocumentInput {
  file: File;
  title: string;
  description: string;
  exhibitionId: string | null;
  artifactId: string | null;
}

export interface DocumentIngestionResult {
  documentId: string;
  fileUrl: string;
  fileType: DocumentFileType;
  processingStatus: DocumentProcessingStatus;
  nextPlannedStage: "text_extraction";
}

export interface TextChunkDraft {
  chunkIndex: number;
  content: string;
  metadata: Record<string, Json>;
}
