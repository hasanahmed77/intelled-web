import { z } from "zod";
import { pointStatuses, pointsToCheck } from "@/features/marking/answers/written";
import { markQuestion, type PointJudgements } from "@/features/marking/mark";
import type { AnswerInput } from "@/features/marking/types";
import { MAX_INPUT_CHARACTERS, MAX_WRITTEN_CHARACTERS } from "@/features/worksheets/limits";
import type { AnswerKey, AttemptResult, WorksheetResponses } from "@/features/worksheets/types";

/**
 * Marks a submitted worksheet against its answer keys. Pure: no database,
 * so it can be unit-tested; the server action loads the keys and stores the
 * result.
 */

const MAX_INPUTS_PER_QUESTION = 120;

// the longest any box may be; overLongAnswer holds the other boxes to the shorter limit
const text = z.string().max(MAX_WRITTEN_CHARACTERS);
const input: z.ZodType<AnswerInput> = z.union([
  text,
  z.array(text).max(12),
  z.array(z.array(text).max(6)).max(6),
  // Venn regions, table rows, links and stages, keyed by id
  z.record(z.string().max(40), text)
]);

/** Shape and size limits for what a client may send. */
export const responsesSchema = z.record(
  z.string().max(80),
  z.record(z.string().regex(/^[a-z](-[a-z]+)?\/[a-z][a-z0-9-]*$/, "keys look like a/x"), input).refine(
    (boxes) => Object.keys(boxes).length <= MAX_INPUTS_PER_QUESTION,
    "too many answers for one question"
  )
);

export type KeyedQuestion = { id: string; key: AnswerKey };

/** Only the boxes a question actually has; anything else the client sent is dropped. */
function responsesFor(question: KeyedQuestion, responses: WorksheetResponses): Record<string, AnswerInput> {
  const given = responses[question.id] ?? {};
  const out: Record<string, AnswerInput> = {};
  for (const part of question.key.parts) {
    for (const box of part.boxes) {
      const id = `${part.id}/${box.id}`;
      if (given[id] !== undefined) out[id] = given[id];
    }
  }
  return out;
}

/** True if a box other than a written answer is longer than MAX_INPUT_CHARACTERS. */
export function overLongAnswer(questions: KeyedQuestion[], responses: WorksheetResponses): boolean {
  const tooLong = (input: AnswerInput): boolean =>
    typeof input === "string" ? input.length > MAX_INPUT_CHARACTERS : Object.values(input).some((v) => tooLong(v as AnswerInput));
  return questions.some((question) => {
    const own = responsesFor(question, responses);
    return question.key.parts.some((part) =>
      part.boxes.some((box) => {
        const input = own[`${part.id}/${box.id}`];
        return box.answer.type !== "written" && input !== undefined && tooLong(input);
      })
    );
  });
}

/** A written box with points for a second opinion. */
export type WrittenBoxToCheck = {
  questionId: string;
  boxKey: string;
  answer: string;
  points: Extract<KeyedQuestion["key"]["parts"][number]["boxes"][number]["answer"], { type: "written" }>["points"];
};

/**
 * Every written box with points for a second opinion. Only so many boxes get one, so the boxes that
 * need it most come first: points the rules were unsure of, then points they didn't match, then
 * answers where they gave every point and it is only a check.
 */
export function writtenBoxesToCheck(questions: KeyedQuestion[], responses: WorksheetResponses): WrittenBoxToCheck[] {
  const unsure: WrittenBoxToCheck[] = [];
  const unmatched: WrittenBoxToCheck[] = [];
  const met: WrittenBoxToCheck[] = [];
  for (const question of questions) {
    const own = responsesFor(question, responses);
    for (const part of question.key.parts) {
      for (const box of part.boxes) {
        const boxKey = `${part.id}/${box.id}`;
        const answer = own[boxKey];
        if (box.answer.type !== "written" || typeof answer !== "string") continue;
        const statuses = pointStatuses(box.answer, answer);
        const points = pointsToCheck(box.answer, statuses, answer);
        if (points.length === 0) continue;
        const all = Object.values(statuses);
        const fullMarks = part.rule.kind === "points" && all.filter((s) => s === "met").length >= part.rule.marks;
        const list = fullMarks ? met : all.includes("unsure") ? unsure : all.includes("unmatched") ? unmatched : met;
        list.push({ questionId: question.id, boxKey, answer, points });
      }
    }
  }
  return [...unsure, ...unmatched, ...met];
}

export function markWorksheet(
  questions: KeyedQuestion[],
  responses: WorksheetResponses,
  judgements: Record<string, PointJudgements> = {}
): { result: AttemptResult; responses: WorksheetResponses; awarded: number; available: number } {
  const kept: WorksheetResponses = {};
  const results = questions.map((question) => {
    const own = responsesFor(question, responses);
    kept[question.id] = own;
    return { questionId: question.id, ...markQuestion(question.key.parts, own, judgements[question.id]) };
  });
  return {
    result: { questions: results },
    responses: kept,
    awarded: results.reduce((sum, q) => sum + q.awarded, 0),
    available: results.reduce((sum, q) => sum + q.available, 0)
  };
}
