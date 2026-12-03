export type ExhibitionStatus = "draft" | "published" | "archived";

export type DocumentFileType = "pdf" | "txt" | "docx";

export type DocumentProcessingStatus =
  | "pending"
  | "uploaded"
  | "processing"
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
          embedding_provider: string | null;
          embedding_model: string | null;
          embedding_dimension: number | null;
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
          embedding_provider?: string | null;
          embedding_model?: string | null;
          embedding_dimension?: number | null;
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
          embedding_provider?: string | null;
          embedding_model?: string | null;
          embedding_dimension?: number | null;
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
      document_analyses: {
        Row: {
          id: string;
          document_id: string;
          status: "running" | "completed" | "failed";
          summary: string;
          result: Record<string, Json>;
          problem_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          status?: "running" | "completed" | "failed";
          summary?: string;
          result?: Record<string, Json>;
          problem_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          status?: "running" | "completed" | "failed";
          summary?: string;
          result?: Record<string, Json>;
          problem_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      document_suggestions: {
        Row: {
          id: string;
          document_id: string;
          analysis_id: string | null;
          type: string;
          severity: "low" | "medium" | "high" | "critical";
          status: "pending" | "accepted" | "rejected" | "modified";
          passage: string;
          explanation: string;
          justification: string;
          recommendation: string;
          original_text: string;
          proposed_text: string;
          sources: Json[];
          page_reference: string | null;
          decision_note: string | null;
          decided_by: string | null;
          decided_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          analysis_id?: string | null;
          type: string;
          severity?: "low" | "medium" | "high" | "critical";
          status?: "pending" | "accepted" | "rejected" | "modified";
          passage?: string;
          explanation?: string;
          justification?: string;
          recommendation?: string;
          original_text?: string;
          proposed_text?: string;
          sources?: Json[];
          page_reference?: string | null;
          decision_note?: string | null;
          decided_by?: string | null;
          decided_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          analysis_id?: string | null;
          type?: string;
          severity?: "low" | "medium" | "high" | "critical";
          status?: "pending" | "accepted" | "rejected" | "modified";
          passage?: string;
          explanation?: string;
          justification?: string;
          recommendation?: string;
          original_text?: string;
          proposed_text?: string;
          sources?: Json[];
          page_reference?: string | null;
          decision_note?: string | null;
          decided_by?: string | null;
          decided_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      ai_activity: {
        Row: {
          id: string;
          action: string;
          document_id: string | null;
          document_title: string | null;
          status: "running" | "completed" | "failed";
          details: Record<string, Json>;
          created_at: string;
        };
        Insert: {
          id?: string;
          action: string;
          document_id?: string | null;
          document_title?: string | null;
          status: "running" | "completed" | "failed";
          details?: Record<string, Json>;
          created_at?: string;
        };
        Update: {
          id?: string;
          action?: string;
          document_id?: string | null;
          document_title?: string | null;
          status?: "running" | "completed" | "failed";
          details?: Record<string, Json>;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_museum_admin: {
        Args: Record<string, never>;
        Returns: boolean;
      };
      match_document_chunks: {
        Args: {
          query_embedding: number[];
          match_count?: number;
          match_threshold?: number;
          filter_exhibition_id?: string | null;
          filter_document_id?: string | null;
          embedding_provider?: string;
          embedding_model?: string;
        };
        Returns: {
          chunk_id: string;
          document_id: string;
          document_title: string;
          content: string;
          metadata: Record<string, Json>;
          similarity: number;
        }[];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
