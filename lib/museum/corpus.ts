export const CORPUS_EXHIBITION_NAMES = [
  "Salle 1 – L'éveil des machines",
  "Salle 2 – Cap sur les étoiles",
  "Salle 3 – Le code du vivant",
  "Salle 4 – L'énergie des étoiles",
  "Salle 5 – Le numérique dans la poche",
  "Salle 6 – Les grandes découvertes",
  "Salle 7 – 2027-2046 : souvenirs du futur",
  "Salle 8 – Climat, énergie et société",
  "Exposition éphémère – Le cabinet des curiosités",
] as const;

const corpusExhibitionNames = new Set(
  CORPUS_EXHIBITION_NAMES.map(normalizeExhibitionName)
);
const corpusExhibitionOrder = new Map(
  CORPUS_EXHIBITION_NAMES.map((name, index) => [
    normalizeExhibitionName(name),
    index,
  ])
);

const corpusDocumentIdsByKnownTitle = new Map([
  ["AR6 Synthesis Report – Climate Change 2023", "D35"],
  ["ITER Cooperation", "D51"],
  ["Grigori Perelman", "D53"],
]);

const corpusDocumentDuplicateNotes = new Map([
  [
    "D08",
    "Même publication que D56 (arXiv 1706.03762) ; les deux fiches sont conservées séparément.",
  ],
  [
    "D56",
    "Même publication que D08 (arXiv 1706.03762) ; les deux fiches sont conservées séparément.",
  ],
]);

const corpusThemeOverlapNotes = new Map([
  [
    normalizeExhibitionName("Salle 4 – L'énergie des étoiles"),
    "Thématique proche de la Salle 8 autour de l’énergie et du climat ; les deux salles restent distinctes.",
  ],
  [
    normalizeExhibitionName("Salle 8 – Climat, énergie et société"),
    "Thématique proche de la Salle 4 autour de l’énergie ; les deux salles restent distinctes.",
  ],
]);

function normalizeExhibitionName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function isCorpusExhibitionName(name: string): boolean {
  return corpusExhibitionNames.has(normalizeExhibitionName(name));
}

export function getCorpusExhibitionOrder(name: string): number {
  return corpusExhibitionOrder.get(normalizeExhibitionName(name)) ?? Number.MAX_SAFE_INTEGER;
}

export function getCorpusThemeOverlapNote(name: string): string | null {
  return corpusThemeOverlapNotes.get(normalizeExhibitionName(name)) ?? null;
}

export function getCorpusDocumentDuplicateNote(
  externalId: string | null | undefined
): string | null {
  return externalId
    ? corpusDocumentDuplicateNotes.get(externalId) ?? null
    : null;
}

export function isCorpusArtifactExternalId(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^OBJ(\d{2,3})$/.exec(value);
  if (!match) return false;

  const number = Number(match[1]);
  const expectedId = `OBJ${number < 10 ? `0${number}` : number}`;
  return number >= 1 && number <= 119 && value === expectedId;
}

export function isCorpusDocumentExternalId(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const match = /^D(\d{2,3})$/.exec(value);
  if (!match) return false;

  const number = Number(match[1]);
  const expectedId = `D${String(number).padStart(2, "0")}`;
  return number >= 1 && number <= 148 && value === expectedId;
}

export function getCorpusDocumentExternalId(
  title: string | null | undefined,
  content: string | null | undefined,
  externalId?: unknown
): string | null {
  if (isCorpusDocumentExternalId(externalId)) return externalId;

  const contentId = content?.match(/^ID source corpus\s*:\s*(D\d{2,3})\s*$/im)?.[1];
  if (isCorpusDocumentExternalId(contentId)) return contentId;

  return title ? corpusDocumentIdsByKnownTitle.get(title.trim()) ?? null : null;
}
