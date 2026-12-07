"use server";

import { requireUser } from "@/features/auth/server";
import { fetchAnswerKeys, fetchQuestionHashes, fetchWorksheet, insertAttempt } from "@/features/worksheets/data";
import { markWorksheet, responsesSchema } from "@/features/worksheets/marking";
import { worksheetPath } from "@/features/worksheets/paths";
import { assertRateLimit } from "@/shared/lib/rate-limit";

export type SubmitResult = { ok: true; attemptId: string } | { ok: false; error: string };

/**
 * Marks a worksheet on the server and stores the attempt. The client sends
 * only what the student typed; answers and marks never come from the client.
 * Each call is one attempt (retries make new attempts).
 */
export async function submitWorksheetAction(worksheetId: string, rawResponses: unknown): Promise<SubmitResult> {
  const user = await requireUser(worksheetPath(worksheetId));

  try {
    assertRateLimit({
      key: `worksheet-submit:${user.id}`,
      limit: 10,
      windowMs: 60_000,
      message: "Too many submissions in a minute. Wait a moment and try again."
    });
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }

  const parsed = responsesSchema.safeParse(rawResponses);
  if (!parsed.success) return { ok: false, error: "Some answers couldn't be read. Shorten very long answers and try again." };

  const worksheet = await fetchWorksheet(worksheetId);
  if (!worksheet) return { ok: false, error: "This worksheet isn't available any more." };

  const questionIds = worksheet.questions.map((q) => q.id);
  const [keys, questionHashes] = await Promise.all([fetchAnswerKeys(questionIds), fetchQuestionHashes(questionIds)]);
  const marked = markWorksheet(keys, parsed.data);

  const attemptId = await insertAttempt({
    userId: user.id,
    worksheetId,
    responses: marked.responses,
    result: marked.result,
    questionHashes,
    awarded: marked.awarded,
    available: marked.available
  });
  return { ok: true, attemptId };
}
