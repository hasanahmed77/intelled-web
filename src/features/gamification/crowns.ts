/** GM-5: a crown per topic for the guided-path level reached. */
export type Crown = "easy" | "medium" | "hard" | "mastered";
type Standing = { level: "easy" | "medium" | "hard"; mastered: boolean; started: boolean };

export const CROWNS: Crown[] = ["easy", "medium", "hard", "mastered"];
export const CROWN_LABEL: Record<Crown, string> = { easy: "Easy", medium: "Medium", hard: "Hard", mastered: "Mastered" };

export function crownFor(standing: Standing | undefined): Crown | null {
  if (!standing?.started) return null;
  return standing.mastered ? "mastered" : standing.level;
}

/** How many topic papers sit at each crown. */
export function crownCounts(standings: Record<string, Standing>): Record<Crown, number> {
  const counts: Record<Crown, number> = { easy: 0, medium: 0, hard: 0, mastered: 0 };
  for (const s of Object.values(standings)) {
    const crown = crownFor(s);
    if (crown) counts[crown] += 1;
  }
  return counts;
}
