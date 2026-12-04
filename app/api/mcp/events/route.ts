import type { NextRequest } from "next/server";
import { subscribeMcpEvents } from "@/lib/mcp-core";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;

      const safeEnqueue = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          closed = true;
          cleanup?.();
        }
      };

      const unsubscribe = subscribeMcpEvents((serialized) => {
        safeEnqueue(`data: ${serialized}\n\n`);
      });

      const heartbeat = setInterval(() => {
        safeEnqueue(": ping\n\n");
      }, 25_000);

      cleanup = () => {
        if (closed) return;
        closed = true;
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // Stream déjà fermé
        }
      };

      request.signal.addEventListener("abort", () => {
        cleanup?.();
      });

      safeEnqueue(": connected\n\n");
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    },
  });
}
