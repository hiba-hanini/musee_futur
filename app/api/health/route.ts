import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { DOCUMENT_PROCESSING_STAGES } from "@/lib/document-processing/pipeline";
import { PLANNED_RAG_STAGES } from "@/lib/rag";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "musee-du-futur",
    supabaseConfigured: isSupabaseConfigured(),
    pipeline: {
      documentProcessing: DOCUMENT_PROCESSING_STAGES,
      rag: PLANNED_RAG_STAGES,
    },
  });
}
