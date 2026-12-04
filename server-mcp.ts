import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

import express from "express";
import cors from "cors";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { analyzeInfoIntoxText } from "@/lib/info-intox";
import type {
  McpExposition,
  McpParadoxePayload,
  McpVoyageTemporelPayload,
} from "@/lib/mcp-events";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const PORT = Number(process.env.MCP_PORT || 3001);

// Corpus de repli en mémoire (2006–2026) lorsque Supabase n'est pas configuré ou hors ligne
const fallbackCorpus: McpExposition[] = [
  {
    id: "DOC-013",
    annee: 2012,
    exposition: "Le Réveil des Réseaux Profonds",
    objet: "Carte graphique NVIDIA GTX 580 (Entraînement AlexNet)",
    thematique: "Intelligence artificielle",
    sourceUrl:
      "https://proceedings.neurips.cc/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf",
    resume:
      "Démonstration de la supériorité des CNN profonds sur GPU, réduisant drastiquement l'erreur sur ImageNet.",
    statut: "Certifié",
  },
  {
    id: "DOC-023",
    annee: 2017,
    exposition: "La Révolution Transformer",
    objet: "Diagramme original de l'architecture Encoder-Decoder Self-Attention",
    thematique: "Intelligence artificielle",
    sourceUrl: "https://arxiv.org/abs/1706.03762",
    resume:
      "Invention de l'architecture Transformer fondée sur l'auto-attention, socle de tous les LLM modernes.",
    statut: "Certifié",
  },
  {
    id: "DOC-041",
    annee: 2026,
    exposition: "L'Humanité Retourne vers la Lune",
    objet: "Capsule habitée Orion & trajectoire Artemis II",
    thematique: "Exploration spatiale",
    sourceUrl: "https://www.nasa.gov/mission/artemis-ii/",
    resume:
      "Premier vol habité autour de la Lune depuis Apollo 17 en 1972.",
    statut: "Certifié",
  },
];

// Expositions créées par l'IA conservées uniquement en mémoire (sans polluer Supabase)
const ephemeralExhibitions: McpExposition[] = [];

function normalizeTitleKey(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, "").trim();
}

async function fetchHybridCorpus(
  annee: number,
  thematique?: string
): Promise<McpExposition[]> {
  const combined: McpExposition[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (item: McpExposition) => {
    const key = normalizeTitleKey(item.exposition);
    if (!key || seenKeys.has(key)) return;
    seenKeys.add(key);
    combined.push(item);
  };

  if (isSupabaseConfigured() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)) {
    try {
      const supabase = createServiceRoleSupabaseClient();
      const [exposRes, milestonesRes, artifactsRes] = await Promise.all([
        supabase
          .from("exhibitions")
          .select("id, title, slug, description, category, era_start, era_end")
          .eq("status", "published")
          .lte("era_start", annee)
          .gte("era_end", annee)
          .order("era_start", { ascending: true }),
        supabase
          .from("timeline_milestones")
          .select(
            "id, period_code, title, subtitle, narrative, year_start, year_end, exhibition_id"
          )
          .lte("year_start", annee)
          .gte("year_end", annee)
          .order("sort_order", { ascending: true }),
        supabase
          .from("artifacts")
          .select("title, exhibition_id, historical_period")
          .limit(80),
      ]);

      const artifactsByExpo = new Map<string, string>();
      for (const art of artifactsRes.data ?? []) {
        if (art.exhibition_id && !artifactsByExpo.has(art.exhibition_id)) {
          artifactsByExpo.set(art.exhibition_id, art.title);
        }
      }

      for (const expo of exposRes.data ?? []) {
        pushUnique({
          id: expo.id,
          annee,
          exposition: expo.title,
          objet:
            artifactsByExpo.get(expo.id) ??
            `Galerie permanente (${expo.era_start}–${expo.era_end})`,
          thematique: expo.category,
          sourceUrl: `/exhibitions/${expo.slug}`,
          resume: expo.description,
          statut: "Certifié",
        });
      }

      for (const milestone of milestonesRes.data ?? []) {
        pushUnique({
          id: milestone.id,
          annee: milestone.year_start,
          exposition: milestone.title,
          objet: milestone.subtitle || `Jalon ${milestone.period_code}`,
          thematique: `Chronologie ${milestone.period_code}`,
          sourceUrl: `/timeline#annee-${milestone.year_start}`,
          resume: milestone.narrative,
          statut: "Certifié",
        });
      }
    } catch (error) {
      console.warn(
        "[MCP] Lecture Supabase indisponible, bascule sur le corpus en mémoire :",
        error instanceof Error ? error.message : String(error)
      );
    }
  }

  for (const item of [...ephemeralExhibitions, ...fallbackCorpus]) {
    if (item.annee === annee) {
      pushUnique(item);
    }
  }

  if (!thematique?.trim()) {
    return combined;
  }

  const needle = normalizeTitleKey(thematique);
  return combined.filter((item) =>
    normalizeTitleKey(`${item.thematique} ${item.exposition}`).includes(needle)
  );
}

// Diffusion temps réel vers le site web (Server-Sent Events)
const clientsWeb = new Set<express.Response>();

function diffuserAuSite(
  evenement: "VOYAGE_TEMPOREL",
  payload: McpVoyageTemporelPayload
): void;
function diffuserAuSite(
  evenement: "NOUVELLE_EXPOSITION_IA",
  payload: McpExposition
): void;
function diffuserAuSite(
  evenement: "ALERTE_PARADOXE_TEMPOREL",
  payload: McpParadoxePayload
): void;
function diffuserAuSite(evenement: string, payload: unknown): void {
  const data = JSON.stringify({
    evenement,
    payload,
    timestamp: new Date().toISOString(),
  });
  for (const client of clientsWeb) {
    try {
      client.write(`data: ${data}\n\n`);
    } catch {
      clientsWeb.delete(client);
    }
  }
}

function createMcpServer(): McpServer {
  const server = new McpServer({
    name: "musee-du-futur-mcp",
    version: "1.0.0",
  });

  // TOOL 1 : Pilotage visuel de la frise temporelle du site web
  server.registerTool(
    "ouvrir_faille_temporelle",
    {
      title: "Ouvrir une faille temporelle",
      description:
        "Pilote l'interface du site Musée du Futur pour voyager à une année précise (2006–2026) et afficher ses expositions en direct.",
      inputSchema: {
        annee: z
          .number()
          .int()
          .min(2006)
          .max(2026)
          .describe("Année cible entre 2006 et 2026"),
        thematique: z.string().optional().describe("Filtre thématique optionnel"),
      },
    },
    async ({ annee, thematique }) => {
      const resultats = await fetchHybridCorpus(annee, thematique);

      diffuserAuSite("VOYAGE_TEMPOREL", {
        annee,
        thematique,
        resultats,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              message: `Le site web du Musée du Futur a basculé en ${annee}.`,
              expositions_affichees: resultats,
            }),
          },
        ],
      };
    }
  );

  // TOOL 2 : Création d'une exposition éphémère IA (sans polluer la BDD)
  server.registerTool(
    "scenographier_exposition_ephemere",
    {
      title: "Scénographier une exposition éphémère IA",
      description:
        "Crée et publie en direct une nouvelle exposition temporaire IA sur le site web du Musée du Futur (2006–2026) sans modifier la base Supabase.",
      inputSchema: {
        titreExposition: z
          .string()
          .min(5)
          .max(100)
          .describe("Titre muséographique de l'exposition"),
        annee: z.number().int().min(2006).max(2026),
        objetPhare: z.string().min(3).max(120),
        thematique: z.enum([
          "Intelligence artificielle",
          "Exploration spatiale",
          "Innovations technologiques",
          "Histoire des sciences",
          "Futur des civilisations",
        ]),
        cartelScientifique: z
          .string()
          .min(20)
          .max(600)
          .describe("Texte explicatif vérifié pour les visiteurs"),
        sourceUrl: z.string().url().describe("URL officielle de référence"),
      },
    },
    async ({
      titreExposition,
      annee,
      objetPhare,
      thematique,
      cartelScientifique,
      sourceUrl,
    }) => {
      const nouvelleExpo: McpExposition = {
        id: `IA-${Date.now().toString().slice(-4)}-${Math.random()
          .toString(36)
          .slice(2, 5)
          .toUpperCase()}`,
        annee,
        exposition: sanitizeText(titreExposition),
        objet: sanitizeText(objetPhare),
        thematique,
        sourceUrl: sourceUrl.trim(),
        resume: sanitizeText(cartelScientifique),
        statut: "Éphémère IA",
      };

      ephemeralExhibitions.unshift(nouvelleExpo);
      if (ephemeralExhibitions.length > 20) {
        ephemeralExhibitions.length = 20;
      }

      diffuserAuSite("NOUVELLE_EXPOSITION_IA", nouvelleExpo);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              message: `Exposition "${nouvelleExpo.exposition}" publiée en direct sur le site web (ID: ${nouvelleExpo.id}).`,
              exposition: nouvelleExpo,
            }),
          },
        ],
      };
    }
  );

  // TOOL 3 : Détecteur de paradoxe temporel / Sécurité & Anachronisme
  server.registerTool(
    "auditer_paradoxe_temporel",
    {
      title: "Auditer un paradoxe temporel",
      description:
        "Vérifie si une innovation proposée respecte la chronologie certifiée du musée (2006–2026) et la date du jour, et déclenche une alerte visuelle sur le site en cas d'anachronisme.",
      inputSchema: {
        nomInnovation: z.string().min(2),
        anneeProposee: z.number().int(),
        datePublicationSource: z.string().describe("Format YYYY-MM-DD"),
      },
    },
    async ({ nomInnovation, anneeProposee, datePublicationSource }) => {
      const aujourdhui = new Date().toISOString().split("T")[0];
      const erreurs: string[] = [];

      if (anneeProposee < 2006 || anneeProposee > 2026) {
        erreurs.push(
          `L'année ${anneeProposee} est hors du périmètre certifié du musée (2006–2026).`
        );
      }

      if (!/^\d{4}-\d{2}-\d{2}$/.test(datePublicationSource)) {
        erreurs.push(
          `La date de publication "${datePublicationSource}" doit respecter le format YYYY-MM-DD.`
        );
      } else if (datePublicationSource > aujourdhui) {
        erreurs.push(
          `La date de publication (${datePublicationSource}) est dans le futur par rapport à aujourd'hui (${aujourdhui}).`
        );
      }

      if (erreurs.length > 0) {
        diffuserAuSite("ALERTE_PARADOXE_TEMPOREL", {
          nomInnovation: sanitizeText(nomInnovation),
          anneeProposee,
          raisons: erreurs,
        });

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                statut: "PARADOXE_DETECTE",
                message: `PARADOXE TEMPOREL DÉTECTÉ : ${erreurs.join(" ")} Une alerte a été déclenchée sur le site.`,
                raisons: erreurs,
              }),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              statut: "VALIDE",
              message: `Validation temporelle réussie pour "${sanitizeText(
                nomInnovation
              )}" (${anneeProposee}).`,
            }),
          },
        ],
      };
    }
  );

  // TOOL 4 : Vérificateur critique Info ou Intox connecté au module A2TS
  server.registerTool(
    "verifier_info_intox",
    {
      title: "Vérifier Info ou Intox (A2TS)",
      description:
        "Analyse une affirmation ou proposition scientifique avec le moteur strict Info ou Intox (RAG + Gemini/Groq + score pondéré). Déclenche une alerte visuelle sur le site si une intox est détectée.",
      inputSchema: {
        texte: z.string().min(10).describe("Affirmation, article ou lien à vérifier"),
        nomInnovation: z
          .string()
          .optional()
          .describe("Nom court affiché en cas d'alerte sur le site"),
        declencherAlerteSiIntox: z
          .boolean()
          .optional()
          .describe("Déclenche une alerte visuelle SSE si le verdict est trompeur (défaut: true)"),
      },
    },
    async ({ texte, nomInnovation, declencherAlerteSiIntox = true }) => {
      const analyse = await analyzeInfoIntoxText(texte);

      if (
        analyse.verdict === "Trompeur / Intox probable" &&
        declencherAlerteSiIntox
      ) {
        const label =
          sanitizeText(nomInnovation || "") ||
          sanitizeText(texte).slice(0, 72) + (texte.length > 72 ? "…" : "");

        const raisons = [
          analyse.rejectionReason ?? analyse.aiExplanation,
          ...analyse.uncertainties.slice(0, 2),
        ].filter((item): item is string => Boolean(item));

        diffuserAuSite("ALERTE_PARADOXE_TEMPOREL", {
          nomInnovation: label,
          raisons,
        });
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              verdict: analyse.verdict,
              reliabilityScore: analyse.reliabilityScore,
              uncertaintyMargin: analyse.uncertaintyMargin,
              aiExplanation: analyse.aiExplanation,
              supportingSources: analyse.supportingSources,
              rejectionReason: analyse.rejectionReason ?? null,
              detectedClues: analyse.detectedClues,
              uncertainties: analyse.uncertainties,
              usedLlm: analyse.usedLlm,
            }),
          },
        ],
      };
    }
  );

  return server;
}

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    server: "musee-du-futur-mcp",
    sseClients: clientsWeb.size,
    ephemeralCount: ephemeralExhibitions.length,
    supabaseConfigured: isSupabaseConfigured(),
  });
});

app.get("/ephemeral", (_req, res) => {
  res.json({ exhibitions: ephemeralExhibitions });
});

app.get("/events", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();
  res.write(": connected\n\n");

  clientsWeb.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(": ping\n\n");
    } catch {
      clearInterval(heartbeat);
      clientsWeb.delete(res);
    }
  }, 25_000);

  req.on("close", () => {
    clearInterval(heartbeat);
    clientsWeb.delete(res);
  });
});

// Endpoint MCP HTTP (Streamable HTTP stateless)
app.post("/mcp", async (req, res) => {
  const server = createMcpServer();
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
});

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
