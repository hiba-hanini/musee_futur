import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import express from "express";
import cors from "cors";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import {
  checkMcpRateLimitForIp,
  createMuseumMcpServer,
  getEphemeralExhibitions,
  getMcpHealthStats,
  subscribeMcpEvents,
  verifyMcpBearerHeader,
} from "@/lib/mcp-core";

const PORT = Number(process.env.MCP_PORT || 3001);

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json(getMcpHealthStats());
});

app.get("/ephemeral", (_req, res) => {
  res.json({ exhibitions: getEphemeralExhibitions() });
});

app.get("/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();
  res.write(": connected\n\n");

  const unsubscribe = subscribeMcpEvents((serialized) => {
    res.write(`data: ${serialized}\n\n`);
  });

  const heartbeat = setInterval(() => {
    try {
      res.write(": ping\n\n");
    } catch {
      clearInterval(heartbeat);
      unsubscribe();
    }
  }, 25_000);

  req.on("close", () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});

// Endpoint MCP HTTP (Streamable HTTP stateless sécurisé)
app.post(
  "/mcp",
  (req, res, next) => {
    const ip = req.ip || req.socket.remoteAddress || "unknown";
    if (!checkMcpRateLimitForIp(ip, 60)) {
      return res.status(429).json({
        jsonrpc: "2.0",
        error: {
          code: -32001,
          message: "Trop de requêtes MCP (limite : 60 requêtes/minute).",
        },
        id: null,
      });
    }
    if (!verifyMcpBearerHeader(req.headers.authorization)) {
      return res.status(401).json({
        jsonrpc: "2.0",
        error: {
          code: -32002,
          message: "Authentification Bearer MCP invalide ou manquante.",
        },
        id: null,
      });
    }
    return next();
  },
  async (req, res) => {
    const server = createMuseumMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });

    res.on("close", () => {
      void transport.close();
      void server.close();
    });

    try {
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error("[MCP] Erreur sur POST /mcp :", error);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: "2.0",
          error: { code: -32603, message: "Internal server error" },
          id: null,
        });
      }
    }
  }
);

app.get("/mcp", (_req, res) => {
  res.status(405).json({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null,
  });
});

app.delete("/mcp", (_req, res) => {
  res.status(405).json({
    jsonrpc: "2.0",
    error: { code: -32000, message: "Method not allowed." },
    id: null,
  });
});

app.listen(PORT, (error?: Error) => {
  if (error) {
    console.error(
      `Impossible de démarrer le serveur MCP sur le port ${PORT} : ${error.message}`
    );
    process.exit(1);
  }
  console.log(`Serveur MCP Musée du Futur actif sur http://localhost:${PORT}/mcp`);
  console.log(`Flux SSE temps réel disponible sur http://localhost:${PORT}/events`);
});
