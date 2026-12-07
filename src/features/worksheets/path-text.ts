import { DIFFICULTIES } from "@/features/content/template";
import { barFor, RULES, type GuidedPath } from "@/features/worksheets/progression";
import { DIFFICULTY_LABEL } from "@/features/worksheets/paths";

const pct = (r: number) => `${Math.round(r * 100)}%`;

/** One line telling the student where they are on the guided path and what moves them on. */
export function pathStatus(path: GuidedPath): string {
  const bar = pct(barFor(path.level));
  const need = RULES.UP_STREAK - path.streak;
  if (path.mastered) {
    return `You've mastered this topic. Keep doing Hard sets to stay sharp.`;
  }
  if (path.recent.length === 0) {
    return path.level === "easy"
      ? `Start with Easy. Score ${bar} or more on ${RULES.UP_STREAK} sets in a row to move up.`
      : `You're on ${DIFFICULTY_LABEL[path.level]}. Score ${bar} or more on ${RULES.UP_STREAK} sets in a row to ${path.level === "hard" ? "master this topic" : "move up"}.`;
  }
  const goal =
    path.level === "hard" ? "to master this topic" : `to reach ${DIFFICULTY_LABEL[DIFFICULTIES[DIFFICULTIES.indexOf(path.level) + 1]]}`;
  if (path.streak === 0) {
    return `Score ${bar} or more on ${RULES.UP_STREAK} sets in a row ${goal}.`;
  }
  return `${path.streak} in a row at ${bar}+. ${need} more ${goal}.`;
}
