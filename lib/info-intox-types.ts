export interface InfoIntoxCriterion {
  name: string;
  score: number;
  weight: number;
  explanation: string;
}

export interface InfoIntoxReference {
  title: string;
  sourceType: "artifact" | "document_chunk";
  similarity: number;
  detail: string;
}

export interface InfoIntoxAnalysisResult {
  reliabilityScore: number;
  uncertaintyMargin: number;
  verdict: "Fiable" | "Incertain / À vérifier" | "Trompeur / Intox probable";
  criteria: InfoIntoxCriterion[];
  detectedClues: string[];
  uncertainties: string[];
  supportingSources: string[];
  rejectionReason?: string;
  ragReferences: InfoIntoxReference[];
  aiExplanation: string;
  usedLlm: boolean;
}

export interface DuplicateMatch {
  id: string;
  title: string;
  exhibitionTitle: string;
  sameGallery: boolean;
  lexicalSimilarity: number;
  isDuplicate: boolean;
}

export interface InnovationVerificationResult {
  accepted: boolean;
  savedArtifactId?: string;
  statusLabel:
    | "Publiée dans la galerie"
    | "À vérifier / En attente"
    | "Refusée (doublon ou incohérence)";
  rejectionReason?: string;
  duplicateCheck: {
    hasDuplicate: boolean;
    closestMatch: DuplicateMatch | null;
    llmVerdict: string;
  };
  internalCoherence: {
    score: number;
    coherent: boolean;
    issues: string[];
    explanation: string;
  };
  sourceCompatibility: {
    reliabilityScore: number;
    uncertaintyMargin: number;
    compatible: boolean;
    verdict: string;
    supportingSources: string[];
    uncertainties: string[];
    references: InfoIntoxReference[];
  };
  criteria: InfoIntoxCriterion[];
  usedLlm: boolean;
}

export interface InfoIntoxDemoExample {
  id: string;
  label: string;
  category: "Fiable" | "Trompeur" | "Difficile à vérifier";
  text: string;
}

export const INFO_INTOX_EXAMPLES: InfoIntoxDemoExample[] = [
  {
    id: "ex-reliable",
    label: "1. Fiable — AlphaFold 2 (2020)",
    category: "Fiable",
    text: "En 2020, lors du benchmark CASP14, le système d'intelligence artificielle AlphaFold 2 développé par DeepMind (publié dans Nature, DOI: 10.1038/s41586-021-03819-2) a atteint une précision médiane inférieure à 1,6 angström pour prédire la structure tridimensionnelle des protéines. Plus de 200 millions de structures ont ensuite été ouvertes avec l'EMBL-EBI, et le prix Nobel de chimie 2024 a récompensé Demis Hassabis et John Jumper (ainsi que David Baker).",
  },
  {
    id: "ex-misleading",
    label: "2. Trompeur — Générateur quantique perpétuel",
    category: "Trompeur",
    text: "RÉVÉLATION CHOC ! Un inventeur anonyme vient de breveter une batterie quantique à énergie infinie qui produit 500 % d'énergie de plus qu'elle n'en consomme en violant la thermodynamique grâce aux vibrations cosmiques ! Tous les gouvernements cachent ce secret miracle qui rend l'électricité 100 % gratuite dès demain, sans aucune perte ni source de chaleur !!",
  },
  {
    id: "ex-uncertain",
    label: "3. Difficile à vérifier — Récifs bioréceptifs (2044)",
    category: "Difficile à vérifier",
    text: "D'après des notes fragmentaires rapportées de 2044, des récifs bioréceptifs imprimés en carbonate marin couplés à des micro-algues sélectionnées auraient restauré environ 60 % de la couverture corallienne de trois lagons pilotes. Aucun protocole expérimental complet ni publication pair-à-pair de 2044 n'est encore disponible pour confirmer ces chiffres en 2026.",
  },
];
