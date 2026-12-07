import { DIFFICULTIES, type Difficulty } from "@/features/content/template";

/**
 * The guided path for one topic on one paper (backlog G-1). Worked out from the
 * student's attempts every time, so it never disagrees with the history.
 *
 * - Start at Easy.
 * - Move up after UP_STREAK worksheets in a row at UP_AT or more at your level.
 * - Move down after DOWN_STREAK in a row under DOWN_BELOW.
 * - Hard is mastered after UP_STREAK in a row at MASTERED_AT or more; Guided
 *   keeps serving Hard. Moving down from Hard loses mastery.
 * - Only the first try at a worksheet counts (a retry has seen the questions),
 *   until every worksheet at that level has been tried; then retries count.
 * - Attempts at other levels (picked by hand) don't move the level.
 */
export const RULES = {
  UP_STREAK: 3,
  UP_AT: 0.75,
  MASTERED_AT: 0.8,
  DOWN_STREAK: 2,
  DOWN_BELOW: 0.4
} as const;

export type PathWorksheet = { id: string; difficulty: Difficulty; number: number };
export type PathAttempt = { worksheetId: string; awarded: number; available: number; submittedAt: string };

export type GuidedPath = {
  level: Difficulty;
  mastered: boolean;
  /** Counted results in a row at this level that meet the bar (towards moving up or mastery). */
  streak: number;
  /** Counted results at this level, newest last (at most the last UP_STREAK). */
  recent: number[];
  /** The worksheet Guided serves next, or null if the level has none. */
  next: PathWorksheet | null;
  /** Whether `next` is a worksheet already tried (all at this level are). */
  nextIsReview: boolean;
};

const ratio = (a: { awarded: number; available: number }) => (a.available > 0 ? a.awarded / a.available : 0);

/** The bar to clear at a level: UP_AT to move up, MASTERED_AT at Hard. */
export const barFor = (level: Difficulty) => (level === "hard" ? RULES.MASTERED_AT : RULES.UP_AT);

export function guidedPath(worksheets: PathWorksheet[], attempts: PathAttempt[]): GuidedPath {
  const byId = new Map(worksheets.map((w) => [w.id, w]));
  const atLevel = (d: Difficulty) => worksheets.filter((w) => w.difficulty === d);
  const sorted = [...attempts]
    .filter((a) => byId.has(a.worksheetId))
    .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt));

  // widened on purpose: move() reassigns it, which narrowing doesn't see
  let level = "easy" as Difficulty;
  let mastered = false;
  let up = 0;
  let down = 0;
  let recent: number[] = [];
  const tried = new Set<string>();

  const move = (to: Difficulty) => {
    level = to;
    up = 0;
    down = 0;
    recent = [];
  };

  for (const a of sorted) {
    const w = byId.get(a.worksheetId)!;
    const firstTry = !tried.has(w.id);
    const levelExhausted = atLevel(w.difficulty).every((x) => tried.has(x.id));
    tried.add(w.id);
    if (w.difficulty !== level || !(firstTry || levelExhausted)) continue;

    const r = ratio(a);
    recent = [...recent, r].slice(-RULES.UP_STREAK);
    if (r >= barFor(level)) {
      up += 1;
      down = 0;
    } else if (r < RULES.DOWN_BELOW) {
      down += 1;
      up = 0;
    } else {
      up = 0;
      down = 0;
    }

    const i = DIFFICULTIES.indexOf(level);
    if (up >= RULES.UP_STREAK) {
      if (level === "hard") {
        mastered = true;
        up = 0;
      } else move(DIFFICULTIES[i + 1]);
    } else if (down >= RULES.DOWN_STREAK && i > 0) {
      mastered = false;
      move(DIFFICULTIES[i - 1]);
    }
  }

  const options = atLevel(level).sort((a, b) => a.number - b.number);
  const untried = options.find((w) => !tried.has(w.id));
  let next: PathWorksheet | null = untried ?? null;
  if (!next && options.length) {
    // all tried: the one with the lowest best score (then the lowest number)
    const best = new Map<string, number>();
    for (const a of sorted) best.set(a.worksheetId, Math.max(best.get(a.worksheetId) ?? 0, ratio(a)));
    next = [...options].sort((a, b) => (best.get(a.id) ?? 0) - (best.get(b.id) ?? 0) || a.number - b.number)[0];
  }

  return { level, mastered, streak: up, recent, next, nextIsReview: !untried && next !== null };
}

/** What changed between two paths (for "you've moved up" on the results page). */
export function pathChange(before: GuidedPath, after: GuidedPath): "up" | "down" | "mastered" | null {
  const b = DIFFICULTIES.indexOf(before.level);
  const a = DIFFICULTIES.indexOf(after.level);
  if (a > b) return "up";
  if (a < b) return "down";
  if (after.mastered && !before.mastered) return "mastered";
  return null;
}

/** Badges for guided-path milestones an attempt reaches: moving up a level, or mastering the topic. */
export function guidedPathBadges(worksheets: PathWorksheet[], history: PathAttempt[], attempt: PathAttempt): string[] {
  const change = pathChange(guidedPath(worksheets, history), guidedPath(worksheets, [...history, attempt]));
  if (change === "up") return ["moving_up"];
  if (change === "mastered") return ["topic_master"];
  return [];
}
