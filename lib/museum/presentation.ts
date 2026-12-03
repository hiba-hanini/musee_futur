const zoneLabels: Record<string, string> = {
  "DIGITAL REVOLUTION": "Révolution numérique",
  "AI LAB": "Laboratoire d'intelligence artificielle",
  "HUMANITY & TECHNOLOGY": "Humanité et technologie",
  "SPACE EXPLORATION": "Exploration spatiale",
  "FUTURE CIVILIZATIONS": "Civilisations du futur",
  "TOMORROW'S WORLD": "Le monde de demain",
};

export function getFrenchZoneLabel(zoneCode: string): string {
  return zoneLabels[zoneCode] ?? zoneCode;
}

export function localizeZoneLabels(text: string): string {
  return Object.entries(zoneLabels).reduce(
    (localized, [zoneCode, label]) => localized.replaceAll(zoneCode, label),
    text
  );
}
