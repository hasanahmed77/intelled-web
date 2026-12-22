import type { PointJudgements } from "@/features/marking/mark";
import type { WrittenPoint } from "@/features/marking/types";
import { MAX_BOXES_PER_SUBMISSION } from "@/features/written-marking/limits";
import { cacheKey, type SecondOpinionRequest, type Verdict } from "@/features/written-marking/second-opinion";

/**
 * Second opinions for one submission's open written points (unsure or unmatched): cached verdicts
 * first, then OpenAI for the rest, within the student's daily cap. Never
 * throws: anything that can't be decided is left out, and the marking engine
 * scores it 0 as "couldn't be checked" (owner decision 2026-12-14).
 */

/** One answer box with points the rules left open. */
export type UnsureBox = {
  questionId: string;
  /** "<partId>/<boxId>" */
  boxKey: string;
  question: string;
  answer: string;
  points: WrittenPoint[];
};

export type JudgeDeps = {
  model: string;
  readCache: (keys: string[]) => Promise<Map<string, Verdict>>;
  writeCache: (rows: Array<{ key: string; verdict: Verdict }>) => Promise<void>;
  /** Counts one OpenAI call against the student's limits; false when any is reached or can't be checked. */
  allowCall: () => Promise<boolean>;
  ask: (request: SecondOpinionRequest) => Promise<Record<string, Verdict>>;
  log?: (message: string, error?: unknown) => void;
};

export { MAX_BOXES_PER_SUBMISSION };

/** question id → PointJudgements, ready for markWorksheet. */
export type WorksheetJudgements = Record<string, PointJudgements>;

export async function judgeUnsureBoxes(boxes: UnsureBox[], deps: JudgeDeps): Promise<WorksheetJudgements> {
  const log = deps.log ?? ((message, error) => console.error(message, error));
  const out: WorksheetJudgements = {};
  const record = (box: UnsureBox, pointId: string, verdict: Verdict) => {
    ((out[box.questionId] ??= {})[box.boxKey] ??= {})[pointId] = verdict;
  };
  if (boxes.length === 0) return out;

  const keyed = boxes.map((box) => ({
    box,
    keys: new Map(box.points.map((p) => [p.id, cacheKey(deps.model, box.question, p, box.answer)]))
  }));

  let cached = new Map<string, Verdict>();
  try {
    cached = await deps.readCache(keyed.flatMap(({ keys }) => [...keys.values()]));
  } catch (error) {
    log("written marking: cache read failed", error);
  }

  const toAsk: Array<{ box: UnsureBox; keys: Map<string, string>; points: WrittenPoint[] }> = [];
  for (const { box, keys } of keyed) {
    const missing: WrittenPoint[] = [];
    for (const point of box.points) {
      const hit = cached.get(keys.get(point.id)!);
      if (hit) record(box, point.id, hit);
      else missing.push(point);
    }
    if (missing.length > 0) toAsk.push({ box, keys, points: missing });
  }

  const allowed: typeof toAsk = [];
  for (const item of toAsk.slice(0, MAX_BOXES_PER_SUBMISSION)) {
    if (!(await deps.allowCall())) break;
    allowed.push(item);
  }

  const answers = await Promise.allSettled(
    allowed.map(({ box, points }) => deps.ask({ question: box.question, answer: box.answer, points }))
  );
  const fresh: Array<{ key: string; verdict: Verdict }> = [];
  answers.forEach((answer, i) => {
    const { box, keys, points } = allowed[i];
    if (answer.status === "rejected") return log("written marking: second opinion failed", answer.reason);
    for (const point of points) {
      const verdict = answer.value[point.id];
      if (!verdict) continue;
      record(box, point.id, verdict);
      fresh.push({ key: keys.get(point.id)!, verdict });
    }
  });

  try {
    await deps.writeCache(fresh);
  } catch (error) {
    log("written marking: cache write failed", error);
  }
  return out;
}
