import { createServiceRoleSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { buildRagPromptContext } from "@/lib/rag";
import { createGroqClient, getGroqConfig } from "@/lib/rag/config";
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

  // 1. Spécificité factuelle & sources (strict : une simple année ne vaut pas source)
  const hasSources =
    /(doi\s*:|10\.\d{4,9}\/|https?:\/\/|nobel|embl|nature|science|arxiv|cern|nasa|cnrs|ieee|lancet|nejm|ipcc|giec|casp14)/i.test(
      clean
    );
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
  const futureYearMatch = clean.match(/\b(202[7-9]|203\d|204[0-6])\b/);
  const plausibilityScore = physicsRedFlags
    ? 5
    : futureYearMatch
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
  // Plafond strict en cas d'impossibilité physique ou d'absence totale de source
  let reliabilityScore = Math.round(weightedSum);
  if (physicsRedFlags) {
    reliabilityScore = Math.min(reliabilityScore, 30);
  } else if (!hasSources) {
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
  const uncertaintyMargin = Math.min(
    38,
    Math.max(5, Math.round(stdDev * 0.34 + lengthUncertainty + ragUncertainty + sourceUncertainty))
  );

  const verdict: InfoIntoxAnalysisResult["verdict"] =
    physicsRedFlags || reliabilityScore < 55
      ? "Trompeur / Intox probable"
      : reliabilityScore >= 80 && hasSources && hypeMatches.length === 0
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

  if (process.env.GROQ_API_KEY) {
    try {
      const groq = createGroqClient();
      const { model } = getGroqConfig();
      const completion = await groq.chat.completions.create({
        model,
        temperature: 0.15,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Tu es le vérificateur scientifique ultra-critique du Musée du Futur (défi A2TS). Adopte une posture de scepticisme strict : il vaut mieux bloquer ou classer comme incertain un propos vrai mais insuffisamment sourcé que laisser passer une intox. Évalue la fiabilité du texte fourni à partir du score mathématique et du contexte RAG. Ne jamais inventer de sources. Retourne un JSON strict : {explanation: string, extraUncertainties: string[]}.",
          },
          {
            role: "user",
            content: `TEXTE:\n${clean}\n\nSCORE MATHÉMATIQUE: ${math.reliabilityScore}/100 (±${math.uncertaintyMargin}%)\nINDICES: ${math.detectedClues.join(" | ")}\n\nCONTEXTE RAG:\n${formattedContext || "Aucun extrait RAG disponible."}`,
          },
        ],
      });
      const raw = completion.choices[0]?.message?.content?.trim();
      if (raw) {
        const parsed = JSON.parse(raw) as {
          explanation?: string;
          extraUncertainties?: string[];
        };
        if (parsed.explanation) {
          aiExplanation = parsed.explanation;
          usedLlm = true;
        }
        if (Array.isArray(parsed.extraUncertainties)) {
          for (const u of parsed.extraUncertainties) {
            if (u && !uncertainties.includes(u)) uncertainties.push(u);
          }
        }
      }
    } catch {
      // Keep deterministic math explanation
    }
  }

  return {
    reliabilityScore: math.reliabilityScore,
    uncertaintyMargin: math.uncertaintyMargin,
    verdict: math.verdict,
    criteria: math.criteria,
    detectedClues: math.detectedClues,
    uncertainties,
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
  let usedLlm = false;
  const uncertainties = [...math.uncertainties];

  // Arbitrage LLM (Groq) sur doublon + cohérence interne + compatibilité sources
  if (process.env.GROQ_API_KEY) {
    try {
      const groq = createGroqClient();
      const { model } = getGroqConfig();
      const topCandidates = matches
        .slice(0, 5)
        .map(
          (m) =>
            `- "${m.title}" (${m.exhibitionTitle}, sim=${Math.round(m.lexicalSimilarity * 100)}%)`
        )
        .join("\n");

      const completion = await groq.chat.completions.create({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content:
              "Tu es le comité scientifique ultra-strict du Musée du Futur. Adopte une tolérance zéro envers les approximations, doublons et affirmations non sourcées : il vaut mieux refuser une proposition vraie mais mal sourcée que laisser passer une erreur ou une intox. Vérifie en 3 axes : (1) doublon ou quasi-doublon par rapport aux œuvres existantes, (2) cohérence interne stricte du texte, (3) compatibilité avec les lois scientifiques et les sources RAG (refuse si aucune source vérifiable ou si affirmation extraordinaire sans preuve). Retourne un JSON strict : {isDuplicate:boolean, duplicateReason:string, internallyCoherent:boolean, coherenceExplanation:string, compatibleWithSources:boolean, sourceVerdict:string, extraUncertainties:string[]}.",
          },
          {
            role: "user",
            content: `GALERIE CHOISIE: ${exhibitionTitle}\nTITRE: ${input.title}\nPÉRIODE: ${input.historicalPeriod}\nDESCRIPTION: ${input.description}\nSOURCE FOURNIE: ${input.sourceUrl || "Aucune"}\n\nŒUVRES EXISTANTES LES PLUS PROCHES:\n${topCandidates || "Aucune"}\n\nEXTRAITS RAG:\n${formattedContext || "Aucun extrait RAG."}`,
          },
        ],
      });

      const raw = completion.choices[0]?.message?.content?.trim();
      if (raw) {
        const parsed = JSON.parse(raw) as {
          isDuplicate?: boolean;
          duplicateReason?: string;
          internallyCoherent?: boolean;
          coherenceExplanation?: string;
          compatibleWithSources?: boolean;
          sourceVerdict?: string;
          extraUncertainties?: string[];
        };
        usedLlm = true;
        if (typeof parsed.isDuplicate === "boolean") {
          hasDuplicate = hasDuplicate || parsed.isDuplicate;
          if (closestMatch) closestMatch.isDuplicate = hasDuplicate;
        }
        if (parsed.duplicateReason) llmDuplicateVerdict = parsed.duplicateReason;
        if (typeof parsed.internallyCoherent === "boolean") {
          internalCoherent = internalCoherent && parsed.internallyCoherent;
          if (!parsed.internallyCoherent) internalScore = Math.min(internalScore, 45);
        }
        if (parsed.coherenceExplanation)
          internalExplanation = parsed.coherenceExplanation;
        if (typeof parsed.compatibleWithSources === "boolean") {
          sourceCompatible =
            parsed.compatibleWithSources && math.reliabilityScore >= 50;
        }
        if (parsed.sourceVerdict) sourceVerdict = parsed.sourceVerdict;
        if (Array.isArray(parsed.extraUncertainties)) {
          for (const u of parsed.extraUncertainties) {
            if (u && !uncertainties.includes(u)) uncertainties.push(u);
          }
        }
      }
    } catch {
      // Keep deterministic pipeline results
    }
  }

  const hasExplicitSource =
    Boolean(input.sourceUrl?.trim()) ||
    /(doi\s*:|10\.\d{4,9}\/|https?:\/\/|nature|science|nobel|cern|nasa|cnrs|ieee|arxiv)/i.test(
      fullText
    );

  const accepted =
    !hasDuplicate &&
    internalCoherent &&
    internalScore >= 65 &&
    sourceCompatible &&
    hasExplicitSource &&
    math.reliabilityScore >= 78;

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
      uncertainties,
      references: refs,
    },
    criteria: math.criteria,
    usedLlm,
  };
}
