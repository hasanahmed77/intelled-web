"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { canPractisePaidSets, isFreeDifficulty } from "@/features/billing/access";
import { awardBadges, fetchBoardSnapshot, fetchGamificationSnapshot, type GamificationSnapshot } from "@/features/gamification/data";
import { rankChanges, type BoardSnapshot } from "@/features/gamification/leaderboard";
import { notifyAttemptChanges, notifyRankChanges } from "@/features/notifications/data";
import {
  fetchAnswerKeys,
  fetchAttemptHistory,
  fetchQuestionHashes,
  fetchTopicWorksheets,
  fetchWorksheet,
  insertAttempt
} from "@/features/worksheets/data";
import { markWorksheet, overLongAnswer, responsesSchema, writtenBoxesToCheck } from "@/features/worksheets/marking";
import { questionText } from "@/features/worksheets/question-text";
import { attemptPath, worksheetPath } from "@/features/worksheets/paths";
import { guidedPathBadges, type PathAttempt, type PathWorksheet } from "@/features/worksheets/progression";
import { judgeWrittenAnswers } from "@/features/written-marking/server";
import { assertRateLimit } from "@/shared/lib/rate-limit";

/** Returned only when the attempt wasn't stored; on success the action redirects to the results. */
export type SubmitError = { ok: false; error: string };

/**
 * Marks a worksheet on the server and stores the attempt. The client sends
 * only what the student typed; answers and marks never come from the client.
 * Each call is one attempt (retries make new attempts). On success it
 * redirects to the results page in the same response, so the client never
 * has to navigate after the action.
 */
export async function submitWorksheetAction(worksheetId: string, rawResponses: unknown): Promise<SubmitError> {
  const user = await requireUser(worksheetPath(worksheetId));

  try {
    await assertRateLimit({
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
  // Easy is free; Medium and Hard (and the guided path's badges) need a paid plan
  const paid = await canPractisePaidSets(user);
  if (!isFreeDifficulty(worksheet.difficulty) && !paid) {
    return { ok: false, error: "Medium and Hard sets are part of the paid plans. See the plans page to upgrade." };
  }

  const questionIds = worksheet.questions.map((q) => q.id);
  // the guided path and gamification state before this attempt, read alongside the keys
  const [keys, questionHashes, before] = await Promise.all([
    fetchAnswerKeys(questionIds),
    fetchQuestionHashes(questionIds),
    readBefore(user.id, worksheet)
  ]);
  if (overLongAnswer(keys, parsed.data)) {
    return { ok: false, error: "Some answers couldn't be read. Shorten very long answers and try again." };
  }

  // written answers: a second opinion checks every point the rules didn't turn down (M-12, M-25)
  const contentById = new Map(worksheet.questions.map((q) => [q.id, q.content]));
  const toCheck = writtenBoxesToCheck(keys, parsed.data).map((box) => ({
    ...box,
    question: questionText(contentById.get(box.questionId), box.boxKey.split("/")[0])
  }));
  const judgements = await judgeWrittenAnswers({ id: user.id, paid }, toCheck);
  const marked = markWorksheet(keys, parsed.data, judgements);

  // XP, streak, set badges, challenges and stats are applied by database triggers on insert
  const attemptId = await insertAttempt({
    userId: user.id,
    worksheetId,
    responses: marked.responses,
    result: marked.result,
    questionHashes,
    awarded: marked.awarded,
    available: marked.available
  });

  // The attempt is stored; nothing after this may stop the student seeing their results.
  if (before) {
    try {
      const attempt: PathAttempt = { worksheetId, awarded: marked.awarded, available: marked.available, submittedAt: new Date().toISOString() };
      if (paid) await awardBadges(user.id, guidedPathBadges(before.topicWorksheets, before.history, attempt));
      await notifyAttemptChanges(user.id, before.snapshot, await fetchGamificationSnapshot(user.id));
      if (before.board) {
        const after = await fetchBoardSnapshot(user.id);
        await notifyRankChanges(user.id, rankChanges(user.id, before.board, after), after.names);
      }
    } catch (error) {
      console.error("worksheet gamification follow-up failed", error);
    }
  }
  revalidateTag("leaderboard", "max");
  redirect(attemptPath(attemptId));
}

type Before = { snapshot: GamificationSnapshot; topicWorksheets: PathWorksheet[]; history: PathAttempt[]; board: BoardSnapshot | null };

async function readBefore(
  userId: string,
  worksheet: { subjectId: string; paper: number; topicId: string }
): Promise<Before | null> {
  try {
    const [snapshot, topicWorksheets, board] = await Promise.all([
      fetchGamificationSnapshot(userId),
      fetchTopicWorksheets(worksheet.subjectId, worksheet.paper, worksheet.topicId),
      // rank-change notifications are a nicety: without the "before" board we just skip them
      fetchBoardSnapshot(userId).catch((error) => {
        console.error("couldn't read the leaderboard before an attempt", error);
        return null;
      })
    ]);
    const history = await fetchAttemptHistory(userId, topicWorksheets.map((w) => w.id));
    return { snapshot, topicWorksheets, history, board };
  } catch (error) {
    console.error("couldn't read gamification state before an attempt", error);
    return null;
  }
}
