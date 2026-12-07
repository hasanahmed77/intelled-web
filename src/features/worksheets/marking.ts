import { z } from "zod";
import { markQuestion } from "@/features/marking/mark";
import type { AnswerInput } from "@/features/marking/types";
import { MAX_INPUT_CHARACTERS } from "@/features/worksheets/limits";
import type { AnswerKey, AttemptResult, WorksheetResponses } from "@/features/worksheets/types";

/**
 * Marks a submitted worksheet against its answer keys. Pure: no database,
 * so it can be unit-tested; the server action loads the keys and stores the
 * result.
 */

const MAX_INPUTS_PER_QUESTION = 120;

const text = z.string().max(MAX_INPUT_CHARACTERS);
const input: z.ZodType<AnswerInput> = z.union([
  text,
  z.array(text).max(12),
  z.array(z.array(text).max(6)).max(6),
  z.record(z.string().max(8), text)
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

export function markWorksheet(
  questions: KeyedQuestion[],
  responses: WorksheetResponses
): { result: AttemptResult; responses: WorksheetResponses; awarded: number; available: number } {
  const kept: WorksheetResponses = {};
  const results = questions.map((question) => {
    const own = responsesFor(question, responses);
    kept[question.id] = own;
    return { questionId: question.id, ...markQuestion(question.key.parts, own) };
  });
  return {
    result: { questions: results },
    responses: kept,
    awarded: results.reduce((sum, q) => sum + q.awarded, 0),
    available: results.reduce((sum, q) => sum + q.available, 0)
  };
}
