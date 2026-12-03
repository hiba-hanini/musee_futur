export type ExhibitionStatus = "draft" | "published" | "archived";

export type DocumentFileType = "pdf" | "txt";

export type DocumentProcessingStatus =
  | "pending"
  | "uploaded"
  | "extracted"
  | "chunked"
  | "indexed"
  | "failed";

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      exhibitions: {
        Row: {
          id: string;
          title: string;
          slug: string;
          description: string;
          cover_image_url: string;
          category: string;
          status: ExhibitionStatus;
          era_start: number;
          era_end: number;
          zone_code: string;
          is_speculative: boolean;
          map_x: number;
          map_y: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          slug: string;
          description: string;
          cover_image_url: string;
          category: string;
          status?: ExhibitionStatus;
          era_start?: number;
          era_end?: number;
          zone_code?: string;
          is_speculative?: boolean;
          map_x?: number;
          map_y?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          slug?: string;
          description?: string;
          cover_image_url?: string;
          category?: string;
          status?: ExhibitionStatus;
          era_start?: number;
          era_end?: number;
          zone_code?: string;
          is_speculative?: boolean;
          map_x?: number;
          map_y?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      timeline_milestones: {
        Row: {
          id: string;
          period_code: string;
          year_start: number;
          year_end: number;
          title: string;
          subtitle: string;
          narrative: string;
          innovations: Json;
          visual_url: string;
          is_speculative: boolean;
          exhibition_id: string | null;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          period_code: string;
          year_start: number;
          year_end: number;
          title: string;
          subtitle?: string;
          narrative: string;
          innovations?: Json;
          visual_url: string;
          is_speculative?: boolean;
          exhibition_id?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          period_code?: string;
          year_start?: number;
          year_end?: number;
          title?: string;
          subtitle?: string;
          narrative?: string;
          innovations?: Json;
          visual_url?: string;
          is_speculative?: boolean;
          exhibition_id?: string | null;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "timeline_milestones_exhibition_id_fkey";
            columns: ["exhibition_id"];
            isOneToOne: false;
            referencedRelation: "exhibitions";
            referencedColumns: ["id"];
          },
        ];
      };
      artifacts: {
        Row: {
          id: string;
          exhibition_id: string;
          title: string;
          description: string;
          category: string;
          historical_period: string;
          image_url: string;
          metadata: Record<string, Json>;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          exhibition_id: string;
          title: string;
          description: string;
          category: string;
          historical_period: string;
          image_url: string;
          metadata?: Record<string, Json>;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          exhibition_id?: string;
          title?: string;
          description?: string;
          category?: string;
          historical_period?: string;
          image_url?: string;
          metadata?: Record<string, Json>;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "artifacts_exhibition_id_fkey";
            columns: ["exhibition_id"];
            isOneToOne: false;
            referencedRelation: "exhibitions";
            referencedColumns: ["id"];
          },
        ];
      };
      documents: {
        Row: {
          id: string;
          exhibition_id: string | null;
          artifact_id: string | null;
          title: string;
          description: string;
          file_url: string;
          file_type: DocumentFileType;
          content: string | null;
          processing_status: DocumentProcessingStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          exhibition_id?: string | null;
          artifact_id?: string | null;
          title: string;
          description?: string;
          file_url: string;
          file_type: DocumentFileType;
          content?: string | null;
          processing_status?: DocumentProcessingStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          exhibition_id?: string | null;
          artifact_id?: string | null;
          title?: string;
          description?: string;
          file_url?: string;
          file_type?: DocumentFileType;
          content?: string | null;
          processing_status?: DocumentProcessingStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "documents_exhibition_id_fkey";
            columns: ["exhibition_id"];
            isOneToOne: false;
            referencedRelation: "exhibitions";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "documents_artifact_id_fkey";
            columns: ["artifact_id"];
            isOneToOne: false;
            referencedRelation: "artifacts";
            referencedColumns: ["id"];
          },
        ];
      };
      document_chunks: {
        Row: {
          id: string;
          document_id: string;
          chunk_index: number;
          content: string;
          metadata: Record<string, Json>;
          embedding: number[] | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          chunk_index: number;
          content: string;
          metadata?: Record<string, Json>;
          embedding?: number[] | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          chunk_index?: number;
          content?: string;
          metadata?: Record<string, Json>;
          embedding?: number[] | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_chunks_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_museum_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
