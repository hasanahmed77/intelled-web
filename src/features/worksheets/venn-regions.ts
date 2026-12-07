/**
 * Plain names for Venn regions keyed by membership ("A", "AB", "none"),
 * e.g. "A only", "A and B only", "In all three", "Outside the circles".
 */
export function regionLabel(key: string, sets: string[], layout: string): string {
  if (key === "none") return "Outside the circles";
  const letters = key.split("");
  if (layout === "nested") return letters.length === 1 ? `${key} only` : `Inside ${letters[letters.length - 1]}`;
  if (letters.length === sets.length) return sets.length === 2 ? `In both ${letters.join(" and ")}` : "In all three";
  if (letters.length === 1) return `${key} only`;
  return `${letters.join(" and ")} only`;
}
