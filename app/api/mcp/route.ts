import { NextRequest, NextResponse } from "next/server";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import {
  checkMcpRateLimitForIp,
  createMuseumMcpServer,
  verifyMcpBearerHeader,
} from "@/lib/mcp-core";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const CORS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Accept, Mcp-Session-Id",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    headers.set(key, value);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS,
  });
}

export async function POST(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";

  if (!checkMcpRateLimitForIp(ip, 60)) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        error: {
          code: -32001,
          message: "Trop de requêtes MCP (limite : 60 requêtes/minute).",
        },
        id: null,
      },
      { status: 429, headers: CORS_HEADERS }
    );
  }

  if (!verifyMcpBearerHeader(request.headers.get("authorization"))) {
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        error: {
          code: -32002,
          message: "Authentification Bearer MCP invalide ou manquante.",
        },
        id: null,
      },
      { status: 401, headers: CORS_HEADERS }
    );
  }

  const server = createMuseumMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    const mcpResponse = await transport.handleRequest(request);
    return withCors(mcpResponse);
  } catch (error) {
    console.error("[/api/mcp] Erreur HTTP MCP :", error);
    return NextResponse.json(
      {
        jsonrpc: "2.0",
        error: {
          code: -32603,
          message:
            error instanceof Error ? error.message : "Internal server error",
        },
        id: null,
      },
      { status: 500, headers: CORS_HEADERS }
    );
  } finally {
    await Promise.allSettled([transport.close(), server.close()]);
  }
}

export function GET() {
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      error: { code: -32000, message: "Method not allowed." },
      id: null,
    },
    { status: 405, headers: CORS_HEADERS }
  );
}

export function DELETE() {
  return NextResponse.json(
    {
      jsonrpc: "2.0",
      error: { code: -32000, message: "Method not allowed." },
      id: null,
    },
    { status: 405, headers: CORS_HEADERS }
  );
}
