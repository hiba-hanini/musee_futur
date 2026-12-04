import { NextRequest, NextResponse } from "next/server";
import {
  analyzeInfoIntoxText,
  verifyAndSubmitInnovation,
} from "@/lib/info-intox";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode?: "analyze" | "propose";
      text?: string;
      exhibitionId?: string;
      title?: string;
      category?: string;
      historicalPeriod?: string;
      description?: string;
      sourceUrl?: string;
    };

    if (body.mode === "propose") {
      if (!body.exhibitionId || !body.title?.trim() || !body.description?.trim()) {
        return NextResponse.json(
          {
            error:
              "Veuillez sélectionner une galerie et renseigner un titre et une description.",
          },
          { status: 400 }
        );
      }

      const result = await verifyAndSubmitInnovation({
        exhibitionId: body.exhibitionId,
        title: body.title,
        category: body.category || "Innovation",
        historicalPeriod: body.historicalPeriod || "2026",
        description: body.description,
        sourceUrl: body.sourceUrl,
      });

      return NextResponse.json(result);
    }

    if (!body.text || body.text.trim().length < 10) {
      return NextResponse.json(
        { error: "Veuillez coller un texte d'au moins 10 caractères." },
        { status: 400 }
      );
    }

    const result = await analyzeInfoIntoxText(body.text);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de l'analyse Info ou Intox.",
      },
      { status: 500 }
    );
  }
}
