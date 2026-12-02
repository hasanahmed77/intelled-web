"use server";

import { revalidateTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/features/auth/server";
import { consumeWorksheetCredit, refundWorksheetCredit } from "@/features/billing/data";
import type { QuestionGradingMetadata } from "@/features/practice/answer-matching/types";
import { fetchUserBadges } from "@/features/gamification/data";
import { createNotificationsForAttempt } from "@/features/notifications/data";
import { fetchProfile } from "@/features/profile/data";
import { assertRateLimit } from "@/shared/lib/rate-limit";
import {
  getMaxTotalAnswerCharacters,
  MAX_ANSWER_CHARACTERS
} from "@/features/practice/limits";
import type { DifficultySelection } from "@/features/practice/types";
import {
  createStaticWorksheetFromBank,
  createAttempt,
  fetchAttemptByWorksheet,
  fetchAttempts,
  fetchWorksheetAnswerKey,
  fetchWorksheetWithQuestions,
  getStaticTopicDifficulty
} from "@/features/practice/data";
import { gradeStaticAnswers } from "@/features/practice/grading";

const generateStaticSchema = z.object({
  educationType: z.string().min(1, "Choose an education type."),
  subject: z.string().min(1, "Choose a subject."),
  topic: z.string().min(1, "Choose a topic."),
  difficulty: z.enum(["easy", "medium", "hard", "auto"])
});

export async function generateStaticWorksheetAction(formData: FormData) {
  const user = await requireUser();
  assertRateLimit({
    key: `static-generate:${user.id}`,
    limit: 12,
    windowMs: 60_000,
    message: "Too many generation requests. Please wait a minute and try again."
  });
  const parsed = generateStaticSchema.safeParse({
    educationType: formData.get("educationType"),
    subject: formData.get("subject"),
    topic: formData.get("topic"),
    difficulty: formData.get("difficulty")
  });

  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Invalid input." };
  }

  const resolvedDifficulty =
    parsed.data.difficulty === "auto"
      ? await getStaticTopicDifficulty({
          userId: user.id,
          educationType: parsed.data.educationType,
          subject: parsed.data.subject,
          topicKey: parsed.data.topic
        })
      : (parsed.data.difficulty as Exclude<DifficultySelection, "auto">);

  let creditConsumed = false;

  try {
    const credit = await consumeWorksheetCredit(user.id, "static");
    if (!credit.ok) {
      return {
        ok: false,
        error: credit.message ?? "Unable to create problem set."
      };
    }

    creditConsumed = true;
    const worksheet = await createStaticWorksheetFromBank({
      userId: user.id,
      educationType: parsed.data.educationType,
      subject: parsed.data.subject,
      topicKey: parsed.data.topic,
      difficulty: resolvedDifficulty
    });

    return { ok: true, worksheetId: worksheet.id };
  } catch (error) {
    if (creditConsumed) {
      await refundWorksheetCredit(user.id, "static");
    }

    return {
      ok: false,
      error: error instanceof Error ? error.message : "Failed to create problem set."
    };
  }
}

const submitSchema = z.object({
  worksheetId: z.string().uuid(),
  questions: z
    .array(
      z.object({
        index: z.number().int().min(1),
        userAnswer: z.preprocess(
          (val) => String(val ?? "").trim(),
          z
            .string()
            .min(1, "All questions must have an answer.")
            .max(
              MAX_ANSWER_CHARACTERS,
              `Each answer must be ${MAX_ANSWER_CHARACTERS} characters or fewer.`
            )
        )
      })
    )
    .min(1)
});

export async function submitAttemptAction(payload: {
  worksheetId: string;
  questions: { index: number; userAnswer: string }[];
}) {
  const user = await requireUser();
  assertRateLimit({
    key: `submit-attempt:${user.id}`,
    limit: 20,
    windowMs: 60_000,
    message: "Too many submissions in a short time. Please wait a minute and try again."
  });
  const parsed = submitSchema.safeParse(payload);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.errors[0]?.message ?? "Check your answers and try again."
    };
  }

  const totalAnswerCharacters = parsed.data.questions.reduce(
    (sum, question) => sum + question.userAnswer.length,
    0
  );
  const maxTotalAnswerCharacters = getMaxTotalAnswerCharacters(parsed.data.questions.length);

  if (totalAnswerCharacters > maxTotalAnswerCharacters) {
    return {
      ok: false,
      error: `Your submission is too long. Keep the total under ${maxTotalAnswerCharacters} characters.`
    };
  }

  const existingAttempt = await fetchAttemptByWorksheet(user.id, parsed.data.worksheetId);
  if (existingAttempt) {
    return {
      ok: false,
      error: "This problem set has already been submitted."
    };
  }

  const worksheet = await fetchWorksheetWithQuestions(user.id, parsed.data.worksheetId);
  if (!worksheet) {
    return {
      ok: false,
      error: "Problem set not found."
    };
  }

  const storedQuestions =
    (worksheet.questions as {
      id: string;
      prompt: string;
      order: number;
      grading?: QuestionGradingMetadata | null;
    }[] | null) ?? [];
  const indexedQuestions = new Map(storedQuestions.map((question) => [question.order, question]));

  if (parsed.data.questions.length !== storedQuestions.length) {
    return {
      ok: false,
      error: "Your submission does not match this problem set."
    };
  }

  const mergedQuestions = [];
  for (const question of parsed.data.questions) {
    const stored = indexedQuestions.get(question.index);
    if (!stored) {
      return {
        ok: false,
        error: "Your submission contains an invalid question."
      };
    }

    mergedQuestions.push({
      index: question.index,
      prompt: stored.prompt,
      userAnswer: question.userAnswer,
      grading: stored.grading ?? undefined
    });
  }

  if (worksheet.source !== "static") {
    return {
      ok: false,
      error: "AI practice has been retired, so this problem set can no longer be submitted."
    };
  }

  const answerKey = await fetchWorksheetAnswerKey(parsed.data.worksheetId);
  if (!answerKey || answerKey.length !== mergedQuestions.length) {
    return {
      ok: false,
      error: "The answer key for this problem set is missing."
    };
  }

  const indexedKey = new Map(answerKey.map((item) => [item.order, item]));
  const keyedQuestions = [];
  for (const question of mergedQuestions) {
    const answer = indexedKey.get(question.index);
    if (!answer) {
      return {
        ok: false,
        error: "The answer key for this problem set is incomplete."
      };
    }
    keyedQuestions.push({
      ...question,
      correctAnswer: answer.correctAnswer,
      feedback: answer.feedback
    });
  }

  const graded = gradeStaticAnswers({ questions: keyedQuestions });

  const correctCount = graded.filter((item) => item.isCorrect).length;
  const score = Math.round((correctCount / graded.length) * 100);

  const [beforeProfile, beforeAttempts, beforeBadges] = await Promise.all([
    fetchProfile(user.id),
    fetchAttempts(user.id),
    fetchUserBadges(user.id)
  ]);

  const result = await createAttempt({
    userId: user.id,
    worksheetId: parsed.data.worksheetId,
    difficulty: worksheet.difficulty as "easy" | "medium" | "hard",
    score,
    answers: graded.map((item) => ({
      index: item.index,
      prompt: item.prompt,
      userAnswer: item.userAnswer,
      feedback: item.feedback,
      isCorrect: item.isCorrect,
      correctAnswer: item.correctAnswer
    }))
  });

  const [afterProfile, afterAttempts, afterBadges] = await Promise.all([
    fetchProfile(user.id),
    fetchAttempts(user.id),
    fetchUserBadges(user.id)
  ]);

  await createNotificationsForAttempt({
    userId: user.id,
    beforeAttempts,
    afterAttempts,
    beforeLevel: beforeProfile?.level ?? 1,
    afterLevel: afterProfile?.level ?? 1,
    beforeBadgeIds: beforeBadges.map((badge) => badge.badge_id),
    afterBadgeIds: afterBadges.map((badge) => badge.badge_id)
  });

  revalidateTag("leaderboard", "max");

  return { ok: true, score: result.score, details: graded };
}
