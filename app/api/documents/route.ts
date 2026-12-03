import { NextResponse, type NextRequest } from "next/server";
import { getCurrentAdminUser } from "@/lib/supabase/auth";
import { getAdminDocuments } from "@/lib/services/documents";
import { ingestDocumentToStorage } from "@/lib/document-processing/pipeline";
import { generateChunkEmbeddings } from "@/lib/rag";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";

export async function GET() {
  const admin = await getCurrentAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  try {
    const documents = await getAdminDocuments();
    return NextResponse.json({ documents });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Impossible de charger les documents.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Fichier PDF, DOCX ou TXT manquant." },
        { status: 400 }
      );
    }

    const result = await ingestDocumentToStorage({
      file,
      title: String(formData.get("title") ?? ""),
      description: String(formData.get("description") ?? ""),
      exhibitionId: String(formData.get("exhibition_id") ?? "").trim() || null,
      artifactId: String(formData.get("artifact_id") ?? "").trim() || null,
    });

    try {
      await generateChunkEmbeddings(result.documentId);
    } catch {
      const supabase = createServiceRoleSupabaseClient();
      await supabase
        .from("documents")
        .update({ processing_status: "failed" })
        .eq("id", result.documentId);
    }

    return NextResponse.json({ document: result }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Erreur lors de l'upload du document.",
      },
      { status: 400 }
    );
  }
}
