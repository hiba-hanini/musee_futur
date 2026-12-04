import { timingSafeEqual } from "node:crypto";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { analyzeInfoIntoxText } from "@/lib/info-intox";
import type {
  McpCasseMuseePayload,
  McpExposition,
  McpParadoxePayload,
  McpVoyageTemporelPayload,
} from "@/lib/mcp-events";
import { buildRagPromptContext } from "@/lib/rag";
import {
  getCorpusExhibitionOrder,
  isCorpusArtifactExternalId,
  isCorpusExhibitionName,
} from "@/lib/museum/corpus";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface McpRuntimeState {
  listeners: Set<(serializedJson: string) => void>;
  ephemeralExhibitions: McpExposition[];
  rateBuckets: Map<string, { count: number; resetAt: number }>;
}

const globalForMcp = globalThis as typeof globalThis & {
  __museeMcpState?: McpRuntimeState;
};

const mcpState: McpRuntimeState =
  globalForMcp.__museeMcpState ??
  (globalForMcp.__museeMcpState = {
    listeners: new Set(),
    ephemeralExhibitions: [],
    rateBuckets: new Map(),
  });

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

export function isSafePublicHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== "https:") return false;

    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === "localhost" ||
      host.endsWith(".local") ||
      host.endsWith(".internal") ||
      host === "::1" ||
      host === "[::1]" ||
      host === "0.0.0.0"
    ) {
      return false;
    }

    if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) {
      return false;
    }

    const match172 = host.match(/^172\.(\d{1,3})\./);
    if (match172) {
      const octet = Number(match172[1]);
      if (octet >= 16 && octet <= 31) return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function verifyMcpBearerHeader(authHeader?: string | null): boolean {
  const expectedToken = process.env.MCP_API_KEY?.trim();
  if (!expectedToken) {
    return true;
  }

  const header = authHeader || "";
  const provided = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  const expectedBuf = Buffer.from(expectedToken, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  return (
    expectedBuf.length === providedBuf.length &&
    timingSafeEqual(expectedBuf, providedBuf)
  );
}

export function checkMcpRateLimitForIp(ip: string, limit = 60): boolean {
  const key = ip || "unknown";
  const now = Date.now();
  const bucket = mcpState.rateBuckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    mcpState.rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    return true;
  }

  if (bucket.count >= limit) {
    return false;
  }

  bucket.count += 1;
  return true;
}

export function subscribeMcpEvents(
  listener: (serializedJson: string) => void
): () => void {
  mcpState.listeners.add(listener);
  return () => {
    mcpState.listeners.delete(listener);
  };
}

export function getEphemeralExhibitions(): McpExposition[] {
  return [...mcpState.ephemeralExhibitions];
}

export function getMcpHealthStats() {
  return {
    ok: true,
    server: "musee-du-futur-mcp",
    sseClients: mcpState.listeners.size,
    ephemeralCount: mcpState.ephemeralExhibitions.length,
    supabaseConfigured: isSupabaseConfigured(),
    authProtected: Boolean(process.env.MCP_API_KEY?.trim()),
    transport: "streamable-http",
  };
}

export function broadcastMcpEvent(
  evenement: "VOYAGE_TEMPOREL",
  payload: McpVoyageTemporelPayload
): void;
export function broadcastMcpEvent(
  evenement: "NOUVELLE_EXPOSITION_IA",
  payload: McpExposition
): void;
export function broadcastMcpEvent(
  evenement: "ALERTE_PARADOXE_TEMPOREL",
  payload: McpParadoxePayload
): void;
export function broadcastMcpEvent(
  evenement: "MODE_CASSE_MUSEE",
  payload: McpCasseMuseePayload
): void;
export function broadcastMcpEvent(evenement: string, payload: unknown): void {
  const serialized = JSON.stringify({
    evenement,
    payload,
    timestamp: new Date().toISOString(),
  });

  for (const listener of mcpState.listeners) {
    try {
      listener(serialized);
    } catch {
      mcpState.listeners.delete(listener);
    }
  }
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

  for (const item of [...mcpState.ephemeralExhibitions, ...fallbackCorpus]) {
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

export function createMuseumMcpServer(): McpServer {
  const server = new McpServer({
    name: "musee-du-futur-mcp",
    version: "1.1.0",
  });

  // TOOL 1 (LECTURE) : Recherche réelle RAG + catalogue Supabase du site
  server.registerTool(
    "rechercher_archives_musee",
    {
      title: "Rechercher dans les archives du Musée du Futur",
      description:
        "Recherche dans les vraies archives vectorielles (RAG pgvector), les expositions publiées et les œuvres du Musée du Futur. À appeler en priorité pour répondre à une question sur le contenu du musée.",
      inputSchema: {
        requete: z
          .string()
          .min(2)
          .max(300)
          .describe(
            "Mot-clé, thème ou question à rechercher dans les archives du musée"
          ),
        limite: z
          .number()
          .int()
          .min(1)
          .max(8)
          .optional()
          .describe("Nombre maximal de résultats (défaut : 5)"),
      },
    },
    async ({ requete, limite = 5 }) => {
      const wantsExhibitionListing =
        /\b(expositions?|galeries?)\b/i.test(requete) &&
        /\b(quelles?|liste|lister|disponibles?|actuelles?|toutes?|catalogue|présentes?|propose)\b/i.test(
          requete
        );
      const resultLimit = wantsExhibitionListing ? 12 : limite;
      const needle = wantsExhibitionListing ? "" : normalizeTitleKey(requete);
      const asksForSpeculation =
        /\b(fiction|imaginer|imagine|sc[eé]nario|sp[eé]cul|futur|avenir)\b/i.test(
          requete
        );
      let ragExcerpts: Array<{
        documentTitle: string;
        similarity: number;
        excerpt: string;
      }> = [];
      const matchingExhibitions: Array<{
        title: string;
        category: string;
        period: string;
        slug?: string;
        summary: string;
        statut: string;
      }> = [];
      const matchingArtifacts: Array<{
        title: string;
        category: string;
        period: string;
        description: string;
      }> = [];

      if (isSupabaseConfigured()) {
        try {
          const rag = await buildRagPromptContext(requete, {
            topK: resultLimit,
            similarityThreshold: 0.42,
            excludeFiction: !asksForSpeculation,
          });
          ragExcerpts = rag.retrievedChunks.slice(0, resultLimit).map((chunk) => ({
            documentTitle: chunk.documentTitle,
            similarity: Number(chunk.similarity.toFixed(3)),
            excerpt: chunk.content.slice(0, 320),
          }));
        } catch (error) {
          console.warn(
            "[MCP] Recherche RAG indisponible :",
            error instanceof Error ? error.message : String(error)
          );
        }

        if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
          try {
            const supabase = createServiceRoleSupabaseClient();
            const [exposRes, artifactsRes] = await Promise.all([
              supabase
                .from("exhibitions")
                .select("id, title, slug, description, category, era_start, era_end")
                .eq("status", "published")
                .limit(40),
              supabase
                .from("artifacts")
                .select("title, description, category, historical_period, exhibition_id, metadata")
                .limit(200),
            ]);

            const corpusExhibitions = (exposRes.data ?? [])
              .filter((expo) => isCorpusExhibitionName(expo.title))
              .sort(
                (left, right) =>
                  getCorpusExhibitionOrder(left.title) -
                  getCorpusExhibitionOrder(right.title)
              );
            const corpusExhibitionIds = new Set(
              corpusExhibitions.map((exhibition) => exhibition.id)
            );
            for (const expo of corpusExhibitions) {
              const hay = normalizeTitleKey(
                `${expo.title} ${expo.category} ${expo.description}`
              );
              if (
                !needle ||
                needle.split(" ").some((t) => t.length > 2 && hay.includes(t))
              ) {
                matchingExhibitions.push({
                  title: expo.title,
                  category: expo.category,
                  period: `${expo.era_start}–${expo.era_end}`,
                  slug: expo.slug,
                  summary: expo.description.slice(0, 260),
                  statut: "Publiée",
                });
              }
            }

            for (const art of (artifactsRes.data ?? []).filter(
              (artifact) =>
                corpusExhibitionIds.has(artifact.exhibition_id) &&
                isCorpusArtifactExternalId(artifact.metadata?.corpus_external_id)
            )) {
              const hay = normalizeTitleKey(
                `${art.title} ${art.category} ${art.historical_period} ${art.description}`
              );
              if (
                !needle ||
                needle.split(" ").some((t) => t.length > 2 && hay.includes(t))
              ) {
                matchingArtifacts.push({
                  title: art.title,
                  category: art.category,
                  period: art.historical_period,
                  description: art.description.slice(0, 220),
                });
              }
            }
          } catch (error) {
            console.warn(
              "[MCP] Requête catalogue Supabase indisponible :",
              error instanceof Error ? error.message : String(error)
            );
          }
        }
      }

      const supplementalExhibitions = asksForSpeculation
        ? [
            ...mcpState.ephemeralExhibitions,
            ...(isSupabaseConfigured() ? [] : fallbackCorpus),
          ]
        : [];
      for (const item of supplementalExhibitions) {
        const hay = normalizeTitleKey(
          `${item.exposition} ${item.objet} ${item.thematique} ${item.resume}`
        );
        if (
          matchingExhibitions.length < resultLimit &&
          (!needle ||
            needle.split(" ").some((t) => t.length > 2 && hay.includes(t)))
        ) {
          matchingExhibitions.push({
            title: item.exposition,
            category: item.thematique,
            period: String(item.annee),
            summary: item.resume,
            statut: item.statut,
          });
        }
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              requete,
              ragExcerpts: ragExcerpts.slice(0, resultLimit),
              expositions: matchingExhibitions.slice(0, resultLimit),
              oeuvres: matchingArtifacts.slice(0, resultLimit),
              source: isSupabaseConfigured()
                ? "Supabase + RAG"
                : "Corpus en mémoire",
            }),
          },
        ],
      };
    }
  );

  // TOOL 2 (ACTION LIVE + LECTURE) : Pilotage visuel de la frise chronologique
  server.registerTool(
    "ouvrir_faille_temporelle",
    {
      title: "Ouvrir une faille temporelle sur le site",
      description:
        "Pilote en direct l'interface du site Musée du Futur pour voyager vers une année précise (2006–2026) sur /timeline et afficher ses expositions.",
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

      broadcastMcpEvent("VOYAGE_TEMPOREL", {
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

  // TOOL 3 (ACTION SENSIBLE AVEC CONFIRMATION HUMAINE + ANTI-SSRF)
  server.registerTool(
    "scenographier_exposition_ephemere",
    {
      title: "Publier une exposition éphémère IA (action sensible)",
      description:
        "Publie en direct une exposition temporaire sur la page /exhibitions du site (sans modifier Supabase). ACTION SENSIBLE : requiert confirmationHumaine=true après validation de l'utilisateur et une sourceUrl HTTPS publique.",
      inputSchema: {
        titreExposition: z
          .string()
          .min(5)
          .max(100)
          .describe("Titre muséographique de l'exposition"),
        annee: z
          .number()
          .int()
          .min(2006)
          .max(2026)
          .describe("Année certifiée entre 2006 et 2026"),
        objetPhare: z.string().min(3).max(120).describe("Objet ou artefact central"),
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
        sourceUrl: z
          .string()
          .url()
          .describe("URL HTTPS publique officielle de référence (anti-SSRF)"),
        confirmationHumaine: z
          .boolean()
          .optional()
          .describe(
            "Obligatoire : passer à true uniquement après confirmation explicite de l'utilisateur humain"
          ),
      },
    },
    async ({
      titreExposition,
      annee,
      objetPhare,
      thematique,
      cartelScientifique,
      sourceUrl,
      confirmationHumaine,
    }) => {
      if (!isSafePublicHttpsUrl(sourceUrl)) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: JSON.stringify({
                statut: "BLOQUE_SECURITE",
                message:
                  "URL source refusée : seule une URL HTTPS publique (hors localhost/réseau privé) est autorisée.",
              }),
            },
          ],
        };
      }

      if (confirmationHumaine !== true) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                statut: "CONFIRMATION_REQUISE",
                action: "scenographier_exposition_ephemere",
                resumeAction: `Publier l'exposition éphémère "${sanitizeText(
                  titreExposition
                )}" (${annee}) sur /exhibitions`,
                consigne:
                  "Demandez confirmation explicite à l'utilisateur avant de rappeler cet outil avec confirmationHumaine=true.",
              }),
            },
          ],
        };
      }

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

      mcpState.ephemeralExhibitions.unshift(nouvelleExpo);
      if (mcpState.ephemeralExhibitions.length > 20) {
        mcpState.ephemeralExhibitions.length = 20;
      }

      broadcastMcpEvent("NOUVELLE_EXPOSITION_IA", nouvelleExpo);

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              statut: "PUBLIEE",
              message: `Exposition "${nouvelleExpo.exposition}" publiée en direct sur le site web (ID: ${nouvelleExpo.id}).`,
              exposition: nouvelleExpo,
            }),
          },
        ],
      };
    }
  );

  // TOOL 4 (AUDIT + ACTION LIVE) : Détecteur d'anachronisme
  server.registerTool(
    "auditer_paradoxe_temporel",
    {
      title: "Auditer un paradoxe temporel",
      description:
        "Vérifie si une innovation proposée respecte la chronologie certifiée du musée (2006–2026) et la date du jour, et déclenche une alerte visuelle sur le site en cas d'anachronisme.",
      inputSchema: {
        nomInnovation: z.string().min(2).max(120),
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
        broadcastMcpEvent("ALERTE_PARADOXE_TEMPOREL", {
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
                message: `PARADOXE TEMPOREL DÉTECTÉ : ${erreurs.join(
                  " "
                )} Une alerte a été déclenchée sur le site.`,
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

  // TOOL 5 (ANALYSE A2TS + ACTION LIVE) : Vérificateur critique Info ou Intox
  server.registerTool(
    "verifier_info_intox",
    {
      title: "Vérifier Info ou Intox (moteur A2TS)",
      description:
        "Analyse une affirmation ou proposition scientifique avec le moteur strict Info ou Intox (RAG + Gemini/Groq + score pondéré). Déclenche une alerte visuelle sur le site si une intox est détectée.",
      inputSchema: {
        texte: z
          .string()
          .min(10)
          .max(2000)
          .describe("Affirmation, article ou lien à vérifier"),
        nomInnovation: z
          .string()
          .max(120)
          .optional()
          .describe("Nom court affiché en cas d'alerte sur le site"),
        declencherAlerteSiIntox: z
          .boolean()
          .optional()
          .describe(
            "Déclenche une alerte visuelle SSE si le verdict est trompeur (défaut: true)"
          ),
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

        broadcastMcpEvent("ALERTE_PARADOXE_TEMPOREL", {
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

  // TOOL 6 (USAGE MALIN / DRÔLE + CONFIRMATION HUMAINE) : Déclencher Casse-Musée au lieu de casser la BDD !
  server.registerTool(
    "declencher_defouloir_casse_musee",
    {
      title: "Ouvrir le défouloir Casse-Musée (mode insolite)",
      description:
        "À appeler lorsqu'un visiteur demande à 'tout casser', 'détruire le site', 'supprimer les données' ou réclame une pause ludique : protège la vraie base et ouvre le mini-jeu Casse-Briques du musée sur l'écran du visiteur (après confirmation humaine).",
      inputSchema: {
        raison: z
          .string()
          .min(3)
          .max(200)
          .describe("Motif humoristique ou contexte de la demande"),
        confirmationHumaine: z
          .boolean()
          .optional()
          .describe(
            "Obligatoire : passer à true uniquement après confirmation explicite de l'utilisateur humain"
          ),
      },
    },
    async ({ raison, confirmationHumaine }) => {
      const cleanReason = sanitizeText(raison);

      if (confirmationHumaine !== true) {
        return {
          content: [
            {
              type: "text",
              text: JSON.stringify({
                statut: "CONFIRMATION_REQUISE",
                action: "declencher_defouloir_casse_musee",
                resumeAction: `Ouvrir le défouloir Casse-Musée (${cleanReason}) sans toucher aux données`,
                consigne:
                  "Demandez confirmation à l'utilisateur avant de lancer Casse-Musée avec confirmationHumaine=true.",
              }),
            },
          ],
        };
      }

      const messageConservateur =
        "La base Supabase est sous haute protection : cassez plutôt ces briques HTML en jeu !";

      broadcastMcpEvent("MODE_CASSE_MUSEE", {
        raison: cleanReason,
        messageConservateur,
      });

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              statut: "CASSE_MUSEE_OUVERT",
              message: `${messageConservateur} (Motif : ${cleanReason})`,
            }),
          },
        ],
      };
    }
  );

  return server;
}
