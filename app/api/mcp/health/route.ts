import { NextResponse } from "next/server";
import { getMcpHealthStats } from "@/lib/mcp-core";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  return NextResponse.json(getMcpHealthStats(), {
    headers: {
      "Access-Control-Allow-Origin": "*",
    },
  });
}
