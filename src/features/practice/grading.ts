import { areAnswersEquivalent } from "@/features/practice/answer-matching/normalize";

function normalize(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

/**
 * Marks curated (question-bank) answers against the stored answer key.
 * Deterministic: no AI. An answer is correct if it matches the key after
 * normalisation or is judged equivalent; otherwise the stored feedback and
 * correct answer are returned.
 *
 * Temporary: replaced by the marking engine in `features/marking` (M-1, M-2).
 */
export function gradeStaticAnswers(params: {
  questions: {
    index: number;
    prompt: string;
    userAnswer: string;
    correctAnswer: string;
    feedback: string;
  }[];
}) {
  return params.questions.map((q) => {
    const canonical = normalize(q.correctAnswer);
    const user = normalize(q.userAnswer);
    const isCorrect =
      (canonical.length > 0 && user === canonical) ||
      areAnswersEquivalent({
        userAnswer: q.userAnswer,
        correctAnswer: q.correctAnswer
      });

    return {
      index: q.index,
      prompt: q.prompt,
      userAnswer: q.userAnswer,
      feedback: isCorrect ? "" : q.feedback,
      isCorrect,
      correctAnswer: isCorrect ? "" : q.correctAnswer
    };
  });
}
