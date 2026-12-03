import { NextResponse, type NextRequest } from "next/server";
import { getPublishedExhibitions } from "@/lib/services/exhibitions";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function GET(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase non configuré." },
      { status: 503 }
    );
  }

  try {
    const query = request.nextUrl.searchParams.get("q") ?? undefined;
    const category = request.nextUrl.searchParams.get("category") ?? undefined;
    const exhibitions = await getPublishedExhibitions({ query, category });
    return NextResponse.json({ exhibitions });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Erreur lors de la récupération des expositions.",
      },
      { status: 500 }
    );
  }
}
