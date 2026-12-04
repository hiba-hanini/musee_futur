import { NextResponse } from "next/server";
import { getEphemeralExhibitions } from "@/lib/mcp-core";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return NextResponse.json(
    { exhibitions: getEphemeralExhibitions() },
    {
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    }
  );
}
