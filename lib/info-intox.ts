import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { buildRagPromptContext } from "@/lib/rag";
import {
  createGeminiClient,
  createGroqClient,
  getGroqConfig,
} from "@/lib/rag/config";
import type {
  DuplicateMatch,
  InfoIntoxAnalysisResult,
  InfoIntoxCriterion,
  InfoIntoxReference,
  InnovationVerificationResult,
} from "./info-intox-types";

export { INFO_INTOX_EXAMPLES } from "./info-intox-types";
export type {
  DuplicateMatch,
  InfoIntoxAnalysisResult,
  InfoIntoxCriterion,
  InfoIntoxDemoExample,
  InfoIntoxReference,
  InnovationVerificationResult,
} from "./info-intox-types";

function normalizeTokens(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 3);
}

function jaccardSimilarity(a: string, b: string): number {
  const setA = new Set(normalizeTokens(a));
  const setB = new Set(normalizeTokens(b));
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const t of setA) {
    if (setB.has(t)) inter++;
  }
  const union = setA.size + setB.size - inter;
  return union > 0 ? inter / union : 0;
}

function charTrigramSimilarity(a: string, b: string): number {
  const cleanA = a.toLowerCase().replace(/\s+/g, " ").trim();
  const cleanB = b.toLowerCase().replace(/\s+/g, " ").trim();
  if (cleanA.length < 3 || cleanB.length < 3) return 0;
  const triA = new Set<string>();
  const triB = new Set<string>();
  for (let i = 0; i <= cleanA.length - 3; i++) triA.add(cleanA.slice(i, i + 3));
  for (let i = 0; i <= cleanB.length - 3; i++) triB.add(cleanB.slice(i, i + 3));
  let inter = 0;
  for (const t of triA) {
    if (triB.has(t)) inter++;
  }
  const union = triA.size + triB.size - inter;
  return union > 0 ? inter / union : 0;
}

function computeMathematicalCriteria(
  text: string,
  ragRefs: InfoIntoxReference[]
): {
  criteria: InfoIntoxCriterion[];
  reliabilityScore: number;
  uncertaintyMargin: number;
  verdict: InfoIntoxAnalysisResult["verdict"];
  detectedClues: string[];
  uncertainties: string[];
} {
  const clean = text.trim();

  // 1. Spécificité factuelle & sources (strict : distinction noms de revues vs mots courants)
  const hasSources =
    /(doi\s*:|10\.\d{4,9}\/|https?:\/\/|\b(?:nobel|embl|arxiv|cern|nasa|cnrs|ieee|ipcc|giec|casp14)\b)/i.test(
      clean
    ) || /\b(?:Nature|Science|Lancet|NEJM)\b/.test(clean);
  const numbersCount = (
    clean.match(
      /\b\d+(?:[.,]\d+)?\s*(?:%|°c|ans|millions|milliards|angstr[oö]m|gw|kwh|km|ms|l)\b/gi
    ) ?? []
  ).length;
  const specificityScore = Math.min(
    100,
    10 + (hasSources ? 50 : 0) + Math.min(40, numbersCount * 10)
  );

  // 2. Sobriété rhétorique (anti-sensationnalisme strict)
  const hypeMatches =
    clean.match(
      /(choc|miracle|secret|cach[eé]|infini|100\s*%\s*gratuit|perpetuel|perp[eé]tuel|jamais vu|tous les gouvernements|violant la thermodynamique|révélation|r[eé]volution totale|garanti|gu[eé]rir tout|sans aucune perte|!!!)/gi
    ) ?? [];
  const exclamations = (clean.match(/!/g) ?? []).length;
  const capsWords = (clean.match(/\b[A-ZÀ-Ÿ]{4,}\b/g) ?? []).filter(
    (w) => !["CASP14", "EMBL", "NASA", "CERN", "IEEE", "CRISPR", "CNRS", "GIEC", "IPCC", "WASP"].includes(w)
  ).length;
  const rhetoricPenalty = Math.min(
    95,
    hypeMatches.length * 28 + exclamations * 8 + capsWords * 7
  );
  const sobrietyScore = Math.max(5, 100 - rhetoricPenalty);

  // 3. Cohérence physique, logique & temporelle (strict)
  const physicsRedFlags =
    /(500\s*%\s*d'[eé]nergie|mouvement perp[eé]tuel|violant la thermodynamique|énergie infinie|[eé]nergie infinie|vibrations cosmiques|sans aucune perte|rendement sup[eé]rieur [àa] 100|plus vite que la lumi[èe]re|fusion froide miracle)/i.test(
      clean
    );
  const hedgingRedFlags =
    /(notes fragmentaires|aucun protocole|non (?:encore )?(?:disponible|confirm[ée]s?|v[ée]rifi[ée]s?)|auraient|serait|selon des rumeurs|non prouv[ée]s?|hypoth[èe]se|sp[ée]culati|fiction|souvenir de 20[2-4]\d)/i.test(
      clean
    );
  const futureYearMatch = clean.match(/\b(202[7-9]|203\d|204[0-6])\b/);
  const plausibilityScore = physicsRedFlags
    ? 5
    : futureYearMatch || hedgingRedFlags
      ? 48
      : 86;

  // 4. Corroboration RAG interne (strict)
  const topSim = ragRefs[0]?.similarity ?? 0;
  const ragScore =
    topSim >= 0.5
      ? Math.min(96, Math.round(55 + topSim * 45))
      : topSim >= 0.3
        ? Math.round(35 + topSim * 40)
        : 22;

  // 5. Diversité lexicale & structure (entropie / type-token ratio)
  const words = clean.toLowerCase().split(/\s+/).filter(Boolean);
  const uniqueRatio = words.length > 0 ? new Set(words).size / words.length : 0;
  const structureScore = Math.min(
    95,
    Math.round(Math.min(1, words.length / 45) * 55 + uniqueRatio * 45)
  );

  const criteria: InfoIntoxCriterion[] = [
    {
      name: "Spécificité factuelle & sources",
      score: specificityScore,
      weight: 0.25,
      explanation: hasSources
        ? `Source primaire ou institution identifiable détectée et ${numbersCount} donnée(s) chiffrée(s).`
        : `Aucune source primaire vérifiable (DOI, URL, revue ou institution) détectée (${numbersCount} donnée(s) chiffrée(s)).`,
    },
    {
      name: "Sobriété rhétorique (anti-sensationnalisme)",
      score: sobrietyScore,
      weight: 0.25,
      explanation:
        hypeMatches.length > 0 || exclamations > 0
          ? `${hypeMatches.length} marqueur(s) sensationnaliste(s) et ${exclamations} point(s) d'exclamation.`
          : "Ton neutre et informatif sans marqueur sensationnaliste.",
    },
    {
      name: "Cohérence physique & temporelle",
      score: plausibilityScore,
      weight: 0.25,
      explanation: physicsRedFlags
        ? "Contradiction directe avec les lois de conservation de l'énergie / thermodynamique."
        : futureYearMatch
          ? `Projection future (${futureYearMatch[0]}) : non vérifiable empiriquement à ce jour.`
          : hedgingRedFlags
            ? "Formulation conditionnelle ou absence de protocole expérimental confirmé."
            : "Cohérent avec les lois physiques et la fenêtre historique 2006–2026.",
    },
    {
      name: "Corroboration RAG (Base du Musée)",
      score: ragScore,
      weight: 0.15,
      explanation:
        ragRefs.length > 0
          ? `${ragRefs.length} source(s) proche(s) trouvée(s) (meilleure similarité : ${Math.round(topSim * 100)} %).`
          : "Aucune archive directement similaire dans le corpus indexé.",
    },
    {
      name: "Richesse lexicale & structure",
      score: structureScore,
      weight: 0.1,
      explanation: `${words.length} mots analysés (diversité lexicale : ${Math.round(uniqueRatio * 100)} %).`,
    },
  ];

  const weightedSum = criteria.reduce(
    (sum, c) => sum + c.score * c.weight,
    0
  );
  // Plafond strict en cas d'impossibilité physique, projection future, conditionnel ou absence de source
  let reliabilityScore = Math.round(weightedSum);
  if (physicsRedFlags) {
    reliabilityScore = Math.min(reliabilityScore, 30);
  } else if (futureYearMatch || hedgingRedFlags || !hasSources) {
    reliabilityScore = Math.min(reliabilityScore, 64);
  }

  // Marge d'incertitude statistique : écart-type des critères + pénalités strictes
  const mean = criteria.reduce((s, c) => s + c.score, 0) / criteria.length;
  const variance =
    criteria.reduce((s, c) => s + Math.pow(c.score - mean, 2), 0) /
    criteria.length;
  const stdDev = Math.sqrt(variance);
  const lengthUncertainty = words.length < 25 ? 12 : words.length < 40 ? 6 : 0;
  const ragUncertainty = ragRefs.length === 0 ? 9 : topSim < 0.4 ? 5 : 0;
  const sourceUncertainty = hasSources ? 0 : 8;
  const hedgingUncertainty = futureYearMatch || hedgingRedFlags ? 10 : 0;
  const uncertaintyMargin = Math.min(
    38,
    Math.max(
      5,
      Math.round(
        stdDev * 0.34 +
          lengthUncertainty +
          ragUncertainty +
          sourceUncertainty +
          hedgingUncertainty
      )
    )
  );

  const verdict: InfoIntoxAnalysisResult["verdict"] =
    physicsRedFlags || reliabilityScore < 55
      ? "Trompeur / Intox probable"
      : reliabilityScore >= 80 &&
          hasSources &&
          !futureYearMatch &&
          !hedgingRedFlags &&
          hypeMatches.length === 0
        ? "Fiable"
        : "Incertain / À vérifier";

  const detectedClues: string[] = [];
  if (hasSources) detectedClues.push("Présence de références ou identifiants vérifiables.");
  if (numbersCount > 0) detectedClues.push(`${numbersCount} valeur(s) quantitative(s) relevée(s).`);
  if (hypeMatches.length > 0)
    detectedClues.push(`Marqueurs émotionnels/hyperboliques : ${hypeMatches.slice(0, 4).join(", ")}.`);
  if (physicsRedFlags)
    detectedClues.push("Alerte scientifique : violation manifeste de la thermodynamique.");

  const uncertainties: string[] = [];
  if (!hasSources)
    uncertainties.push("Aucune source primaire (DOI, institution, lien) citée dans le texte.");
  if (futureYearMatch)
    uncertainties.push(`Référence à une année future (${futureYearMatch[0]}) : donnée prospective non vérifiable empiriquement.`);
  if (hedgingRedFlags)
    uncertainties.push("Marqueurs d'incertitude détectés (conditionnel, notes fragmentaires ou absence de protocole publié).");
  if (topSim < 0.35)
    uncertainties.push("Faible recoupement avec les documents actuellement indexés dans le musée.");
  if (words.length < 25)
    uncertainties.push("Texte court : contexte insuffisant pour une validation exhaustive.");

  return {
    criteria,
    reliabilityScore,
    uncertaintyMargin,
    verdict,
    detectedClues,
    uncertainties,
  };
}

async function fetchRagReferences(query: string): Promise<{
  refs: InfoIntoxReference[];
  formattedContext: string;
}> {
  const refs: InfoIntoxReference[] = [];
  let formattedContext = "";

  if (isSupabaseConfigured()) {
    try {
      const rag = await buildRagPromptContext(query.slice(0, 500), {
        topK: 4,
        similarityThreshold: 0.2,
      });
      formattedContext = rag.formattedContext;
      for (const s of rag.retrievedChunks) {
        refs.push({
          title: s.documentTitle,
          sourceType: "document_chunk",
          similarity: Number(s.similarity.toFixed(2)),
          detail: s.content.slice(0, 140),
        });
      }
    } catch {
      // Fallback gracefully if pgvector/Gemini embeddings are unavailable
    }

    try {
      const supabase = createServiceRoleSupabaseClient();
      const { data: artifacts } = await supabase
        .from("artifacts")
        .select("id, title, historical_period, description")
        .limit(80);
      if (artifacts) {
        const scored = artifacts
          .map((a) => ({
            title: a.title,
            period: a.historical_period,
            sim: Math.max(
              jaccardSimilarity(query, `${a.title} ${a.description}`),
              charTrigramSimilarity(query.slice(0, 120), a.title)
            ),
          }))
          .filter((a) => a.sim >= 0.18)
          .sort((a, b) => b.sim - a.sim)
          .slice(0, 3);
        for (const m of scored) {
          refs.push({
            title: m.title,
            sourceType: "artifact",
            similarity: Number(m.sim.toFixed(2)),
            detail: m.period,
          });
        }
      }
    } catch {
      // Ignore DB error in fallback
    }
  }

  refs.sort((a, b) => b.similarity - a.similarity);
  return { refs: refs.slice(0, 5), formattedContext };
}

async function callStrictJsonLlm<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<T | null> {
  if (process.env.GEMINI_API_KEY) {
    const ai = createGeminiClient();
    const geminiModels = Array.from(
      new Set(
        [
          process.env.GEMINI_CHAT_MODEL?.trim(),
          "gemini-3.5-flash-lite",
          "gemini-2.5-flash",
        ].filter((m): m is string => Boolean(m))
      )
    );

    for (const model of geminiModels) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: `${systemPrompt}\n\n${userPrompt}`,
          config: {
            temperature: 0.1,
            responseMimeType: "application/json",
          },
        });
        const raw = response.text?.trim();
        if (raw) {
          return JSON.parse(raw) as T;
        }
      } catch (err) {
        console.warn(`[info-intox] Gemini (${model}) fallback:`, err);
      }
    }
  }

  if (process.env.GROQ_API_KEY) {
    const groq = createGroqClient();
    const configured = getGroqConfig().model;
    const candidateModels = Array.from(
      new Set([configured, "openai/gpt-oss-120b", "openai/gpt-oss-20b"])
    );
    for (const model of candidateModels) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        });
        const raw = completion.choices[0]?.message?.content?.trim();
        if (raw) {
          return JSON.parse(raw) as T;
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (!/model_not_found|404|does not exist/i.test(msg)) {
          console.warn(`[info-intox] Groq (${model}) fallback:`, msg);
          break;
        }
      }
    }
  }

  return null;
}

function extractFallbackSupportingSources(
  text: string,
  refs: InfoIntoxReference[],
  extraUrl?: string
): string[] {
  const sources: string[] = [];
  if (extraUrl?.trim()) {
    sources.push(extraUrl.trim());
  }
  const urlAndDoiMatches =
    text.match(/(?:https?:\/\/[^\s),;]+|doi\s*:\s*10\.\d{4,9}\/[^\s),;]+)/gi) ?? [];
  for (const m of urlAndDoiMatches) {
    const clean = m.trim();
    if (clean && !sources.includes(clean)) sources.push(clean);
  }
  for (const r of refs) {
    if (r.similarity >= 0.45 && !sources.includes(r.title)) {
      sources.push(`${r.title} (${Math.round(r.similarity * 100)} % RAG)`);
    }
  }
  return sources.slice(0, 5);
}

export async function analyzeInfoIntoxText(
  text: string
): Promise<InfoIntoxAnalysisResult> {
  const clean = text.trim();
  const { refs, formattedContext } = await fetchRagReferences(clean);
  const math = computeMathematicalCriteria(clean, refs);

  let aiExplanation = `Analyse mathématique pondérée (${math.reliabilityScore}/100, marge ±${math.uncertaintyMargin}%). ${
    math.verdict === "Fiable"
      ? "Les indicateurs de spécificité, de sobriété et de cohérence convergent vers une information crédible."
      : math.verdict === "Incertain / À vérifier"
        ? "Plusieurs éléments manquent de corroboration empirique ou relèvent d'une projection."
        : "Des marqueurs sensationnalistes ou des incohérences scientifiques majeures ont été relevés."
  }`;
  let usedLlm = false;
  const uncertainties = [...math.uncertainties];

  let finalScore = math.reliabilityScore;
  let finalVerdict = math.verdict;
  let supportingSources: string[] = [];
  let rejectionReason: string | undefined;

  const parsed = await callStrictJsonLlm<{
    explanation?: string;
    supportingSources?: string[];
    rejectionReason?: string | null;
    extraUncertainties?: string[];
    llmVerdict?: InfoIntoxAnalysisResult["verdict"];
  }>(
    'Tu es le vérificateur scientifique critique du Musée du Futur (défi A2TS). RÈGLE D\'OR : Les extraits fournis dans CONTEXTE RAG proviennent de la base documentaire officielle du Musée (NobelPrize, Nature, Science, CNRS, etc.) et FONT FOI par rapport à ta mémoire pré-entraînée (notamment pour 2024–2026). Si un extrait RAG ou un DOI/URL vérifiable confirme les faits du texte, classe-le "Fiable", explique pourquoi et cite exactement ces titres/sources dans supportingSources (sans jamais en inventer). Si aucune source fiable ni extrait RAG ne confirme le texte, ou si le texte contient une spéculation/projection future ou une incohérence, reste strict (classe "Incertain / À vérifier" ou "Trompeur / Intox probable"). En cas de refus ou d\'incohérence (thermodynamique, contradiction interne/RAG), rédige rejectionReason en UNE SEULE PHRASE directe (sinon null). Retourne un JSON strict : {explanation: string, supportingSources: string[], rejectionReason: string | null, extraUncertainties: string[], llmVerdict: "Fiable" | "Incertain / À vérifier" | "Trompeur / Intox probable"}.',
    `TEXTE:\n${clean}\n\nSCORE MATHÉMATIQUE: ${math.reliabilityScore}/100 (±${math.uncertaintyMargin}%)\nVERDICT MATHÉMATIQUE: ${math.verdict}\nINDICES: ${math.detectedClues.join(" | ")}\n\nCONTEXTE RAG:\n${formattedContext || "Aucun extrait RAG disponible."}`
  );

  if (parsed) {
    if (parsed.explanation) {
      aiExplanation = parsed.explanation;
      usedLlm = true;
    }
    if (Array.isArray(parsed.supportingSources)) {
      supportingSources = parsed.supportingSources
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (typeof parsed.rejectionReason === "string" && parsed.rejectionReason.trim()) {
      rejectionReason = parsed.rejectionReason.trim();
    }
    if (Array.isArray(parsed.extraUncertainties)) {
      for (const u of parsed.extraUncertainties) {
        if (u && !uncertainties.includes(u)) uncertainties.push(u);
      }
    }
    // Mode downgrade-only : le LLM peut abaisser un verdict trop optimiste, jamais promouvoir un texte incertain/intox en Fiable
    if (parsed.llmVerdict === "Trompeur / Intox probable") {
      finalVerdict = "Trompeur / Intox probable";
      finalScore = Math.min(finalScore, 45);
    } else if (
      parsed.llmVerdict === "Incertain / À vérifier" &&
      finalVerdict === "Fiable"
    ) {
      finalVerdict = "Incertain / À vérifier";
      finalScore = Math.min(finalScore, 64);
    }
  }

  if (finalVerdict === "Trompeur / Intox probable") {
    supportingSources = [];
    if (!rejectionReason) {
      rejectionReason =
        math.criteria[2].score <= 15
          ? "Proposition rejetée car elle contredit les lois physiques connues (conservation de l'énergie / thermodynamique)."
          : math.criteria[1].score < 60
            ? "Proposition rejetée en raison d'un ton sensationnaliste non étayé par des sources scientifiques."
            : "Proposition rejetée faute de sources vérifiables et de cohérence avec le corpus scientifique.";
    }
  } else if (finalVerdict === "Incertain / À vérifier") {
    // Pour un cas spéculatif ou insuffisamment vérifié, on ne fabrique pas de confirmation automatique via le repli lexical
    supportingSources = supportingSources.filter(Boolean);
  } else if (supportingSources.length === 0) {
    supportingSources = extractFallbackSupportingSources(clean, refs);
  }

  return {
    reliabilityScore: finalScore,
    uncertaintyMargin: math.uncertaintyMargin,
    verdict: finalVerdict,
    criteria: math.criteria,
    detectedClues: math.detectedClues,
    uncertainties,
    supportingSources,
    rejectionReason,
    ragReferences: refs,
    aiExplanation,
    usedLlm,
  };
}

export async function verifyAndSubmitInnovation(input: {
  exhibitionId: string;
  title: string;
  category: string;
  historicalPeriod: string;
  description: string;
  sourceUrl?: string;
}): Promise<InnovationVerificationResult> {
  const supabase = isSupabaseConfigured()
    ? createServiceRoleSupabaseClient()
    : null;

  // 0. Charger la galerie cible et les œuvres existantes
  let exhibitionTitle = "Galerie sélectionnée";
  let existingArtifacts: Array<{
    id: string;
    title: string;
    description: string;
    exhibition_id: string;
    exhibition_title: string;
  }> = [];

  if (supabase) {
    const [{ data: expo }, { data: arts }] = await Promise.all([
      supabase
        .from("exhibitions")
        .select("id, title")
        .eq("id", input.exhibitionId)
        .maybeSingle(),
      supabase
        .from("artifacts")
        .select("id, title, description, exhibition_id, exhibitions(title)")
        .limit(200),
    ]);

    if (expo?.title) exhibitionTitle = expo.title;
    if (arts) {
      existingArtifacts = arts.map((a) => {
        const rel = a.exhibitions as unknown as { title?: string } | null;
        return {
          id: a.id,
          title: a.title,
          description: a.description,
          exhibition_id: a.exhibition_id,
          exhibition_title: rel?.title ?? "Autre galerie",
        };
      });
    }
  }

  // 1. Étape 1 — Détection mathématique de doublon (Jaccard + trigrammes)
  const fullText = `${input.title}. ${input.description} ${input.sourceUrl ?? ""}`.trim();
  const matches: DuplicateMatch[] = existingArtifacts
    .map((a) => {
      const titleSim = Math.max(
        jaccardSimilarity(input.title, a.title),
        charTrigramSimilarity(input.title, a.title)
      );
      const bodySim = jaccardSimilarity(input.description, a.description);
      const combined = Math.min(1, titleSim * 0.65 + bodySim * 0.35);
      return {
        id: a.id,
        title: a.title,
        exhibitionTitle: a.exhibition_title,
        sameGallery: a.exhibition_id === input.exhibitionId,
        lexicalSimilarity: Number(combined.toFixed(2)),
        isDuplicate: combined >= 0.5 || titleSim >= 0.65,
      };
    })
    .sort((a, b) => b.lexicalSimilarity - a.lexicalSimilarity);

  const closestMatch: DuplicateMatch | null = matches[0] ?? null;
  let hasDuplicate = Boolean(closestMatch?.isDuplicate);
  let llmDuplicateVerdict = closestMatch
    ? `Œuvre la plus proche : « ${closestMatch.title} » (${Math.round(closestMatch.lexicalSimilarity * 100)} % de similarité mathématique).`
    : "Aucune œuvre similaire trouvée dans la base.";

  // 2. Étape 2 & 3 — Mathématiques + RAG
  const { refs, formattedContext } = await fetchRagReferences(fullText);
  const math = computeMathematicalCriteria(fullText, refs);

  const internalIssues: string[] = [];
  if (input.title.trim().length < 5)
    internalIssues.push("Le titre est trop court pour identifier l'innovation.");
  if (input.description.trim().length < 40)
    internalIssues.push("La description est trop brève (minimum ~40 caractères recommandé).");
  const coherenceCriterion = math.criteria[2];
  if (coherenceCriterion.score < 40) {
    internalIssues.push(coherenceCriterion.explanation);
  }

  let internalScore = Math.round(
    (coherenceCriterion.score + math.criteria[4].score) / 2
  );
  let internalCoherent = internalIssues.length === 0 && internalScore >= 50;
  let internalExplanation = internalCoherent
    ? "Les propositions internes (titre, période, description) sont logiquement et physiquement cohérentes."
    : internalIssues.join(" ");

  let sourceCompatible = math.reliabilityScore >= 60 && !hasDuplicate;
  let sourceVerdict: string = math.verdict;
  let supportingSources: string[] = [];
  let rejectionReason: string | undefined;
  let usedLlm = false;
  const uncertainties = [...math.uncertainties];

  // Arbitrage LLM (Groq / Gemini) sur doublon + cohérence interne + compatibilité sources
  const topCandidates = matches
    .slice(0, 5)
    .map(
      (m) =>
        `- "${m.title}" (${m.exhibitionTitle}, sim=${Math.round(m.lexicalSimilarity * 100)}%)`
    )
    .join("\n");

  const parsedProposal = await callStrictJsonLlm<{
    isDuplicate?: boolean;
    duplicateReason?: string;
    internallyCoherent?: boolean;
    coherenceExplanation?: string;
    compatibleWithSources?: boolean;
    sourceVerdict?: string;
    supportingSources?: string[];
    rejectionReason?: string | null;
    extraUncertainties?: string[];
  }>(
    "Tu es le comité scientifique strict du Musée du Futur. RÈGLE D'OR : Les extraits fournis dans EXTRAITS RAG proviennent de la base officielle du Musée et FONT FOI sur ta mémoire pré-entraînée. Adopte une posture rigoureuse : vérifie en 3 axes : (1) doublon ou quasi-doublon par rapport aux œuvres existantes, (2) cohérence interne stricte du texte, (3) compatibilité avec les lois scientifiques et les sources RAG (refuse si aucune source vérifiable ou si affirmation extraordinaire sans preuve). Si des sources (extraits RAG, URL ou DOI fourni) confirment la véracité, cite-les explicitement dans supportingSources (sinon [], sans jamais inventer de sources). Si tu refuses la proposition pour incohérence ou doublon, fournis rejectionReason en UNE SEULE PHRASE concise expliquant la cause exacte (sinon null). Retourne un JSON strict : {isDuplicate:boolean, duplicateReason:string, internallyCoherent:boolean, coherenceExplanation:string, compatibleWithSources:boolean, sourceVerdict:string, supportingSources:string[], rejectionReason:string|null, extraUncertainties:string[]}.",
    `GALERIE CHOISIE: ${exhibitionTitle}\nTITRE: ${input.title}\nPÉRIODE: ${input.historicalPeriod}\nDESCRIPTION: ${input.description}\nSOURCE FOURNIE: ${input.sourceUrl || "Aucune"}\n\nŒUVRES EXISTANTES LES PLUS PROCHES:\n${topCandidates || "Aucune"}\n\nEXTRAITS RAG:\n${formattedContext || "Aucun extrait RAG."}`
  );

  if (parsedProposal) {
    usedLlm = true;
    if (typeof parsedProposal.isDuplicate === "boolean") {
      hasDuplicate = hasDuplicate || parsedProposal.isDuplicate;
      if (closestMatch) closestMatch.isDuplicate = hasDuplicate;
    }
    if (parsedProposal.duplicateReason)
      llmDuplicateVerdict = parsedProposal.duplicateReason;
    if (typeof parsedProposal.internallyCoherent === "boolean") {
      internalCoherent = internalCoherent && parsedProposal.internallyCoherent;
      if (!parsedProposal.internallyCoherent)
        internalScore = Math.min(internalScore, 45);
    }
    if (parsedProposal.coherenceExplanation)
      internalExplanation = parsedProposal.coherenceExplanation;
    if (typeof parsedProposal.compatibleWithSources === "boolean") {
      sourceCompatible =
        parsedProposal.compatibleWithSources && math.reliabilityScore >= 50;
    }
    if (parsedProposal.sourceVerdict)
      sourceVerdict = parsedProposal.sourceVerdict;
    if (Array.isArray(parsedProposal.supportingSources)) {
      supportingSources = parsedProposal.supportingSources
        .map((s) => s.trim())
        .filter(Boolean);
    }
    if (
      typeof parsedProposal.rejectionReason === "string" &&
      parsedProposal.rejectionReason.trim()
    ) {
      rejectionReason = parsedProposal.rejectionReason.trim();
    }
    if (Array.isArray(parsedProposal.extraUncertainties)) {
      for (const u of parsedProposal.extraUncertainties) {
        if (u && !uncertainties.includes(u)) uncertainties.push(u);
      }
    }
  }

  const hasExplicitSource =
    Boolean(input.sourceUrl?.trim()) ||
    /(doi\s*:|10\.\d{4,9}\/|https?:\/\/|\b(?:nobel|cern|nasa|cnrs|ieee|arxiv|embl|ipcc|giec)\b)/i.test(
      fullText
    ) ||
    /\b(?:Nature|Science|Lancet|NEJM)\b/.test(fullText);

  const accepted =
    !hasDuplicate &&
    internalCoherent &&
    internalScore >= 65 &&
    sourceCompatible &&
    hasExplicitSource &&
    math.reliabilityScore >= 78;

  if (!accepted) {
    if (!rejectionReason) {
      rejectionReason = hasDuplicate
        ? `Proposition refusée car elle recouvre une œuvre déjà présente dans le musée (« ${closestMatch?.title ?? "doublon détecté"} »).`
        : !internalCoherent
          ? `Proposition refusée pour incohérence interne : ${internalExplanation}`
          : !hasExplicitSource
            ? "Proposition refusée faute de source primaire vérifiable (DOI, URL ou institution reconnue)."
            : "Proposition refusée car son score de fiabilité reste insuffisant au regard des critères scientifiques et du corpus RAG.";
    }
  } else if (supportingSources.length === 0) {
    supportingSources = extractFallbackSupportingSources(
      fullText,
      refs,
      input.sourceUrl
    );
  }

  let savedArtifactId: string | undefined;
  let statusLabel: InnovationVerificationResult["statusLabel"] = accepted
    ? "Publiée dans la galerie"
    : hasDuplicate || !internalCoherent
      ? "Refusée (doublon ou incohérence)"
      : "À vérifier / En attente";

  if (accepted && supabase && input.exhibitionId) {
    try {
      const { data: inserted } = await supabase
        .from("artifacts")
        .insert({
          exhibition_id: input.exhibitionId,
          title: input.title.trim(),
          description: input.description.trim(),
          category: input.category.trim() || "Innovation Vérifiée",
          historical_period: input.historicalPeriod.trim() || "2026",
          image_url: "/images/artifact-perceptron.svg",
          metadata: {
            statut_corpus: "Proposition vérifiée (Info ou Intox A2TS)",
            score_fiabilite: math.reliabilityScore,
            marge_incertitude: math.uncertaintyMargin,
            source_url: input.sourceUrl?.trim() || null,
          },
        })
        .select("id")
        .single();
      if (inserted?.id) {
        savedArtifactId = inserted.id;
      }
    } catch {
      statusLabel = "À vérifier / En attente";
    }
  }

  return {
    accepted,
    savedArtifactId,
    statusLabel,
    rejectionReason,
    duplicateCheck: {
      hasDuplicate,
      closestMatch,
      llmVerdict: llmDuplicateVerdict,
    },
    internalCoherence: {
      score: internalScore,
      coherent: internalCoherent,
      issues: internalIssues,
      explanation: internalExplanation,
    },
    sourceCompatibility: {
      reliabilityScore: math.reliabilityScore,
      uncertaintyMargin: math.uncertaintyMargin,
      compatible: sourceCompatible,
      verdict: sourceVerdict,
      supportingSources,
      uncertainties,
      references: refs,
    },
    criteria: math.criteria,
    usedLlm,
  };
}
