export const CORPUS_EXHIBITION_NAMES = [
  "Salle 1 – L'éveil des machines",
  "Salle 2 – Cap sur les étoiles",
  "Salle 3 – Le code du vivant",
  "Salle 4 – L'énergie des étoiles",
  "Salle 5 – Le numérique dans la poche",
  "Salle 6 – Les grandes découvertes",
  "Salle 7 – 2027-2046 : souvenirs du futur",
  "Exposition éphémère – Le cabinet des curiosités",
  "Salle 8 – Climat, énergie et société",
] as const;

const corpusExhibitionNames = new Set(
  CORPUS_EXHIBITION_NAMES.map(normalizeExhibitionName)
);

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
