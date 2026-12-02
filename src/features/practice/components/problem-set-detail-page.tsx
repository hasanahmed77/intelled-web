import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { fetchProfile } from "@/features/profile/data";
import { fetchAttemptByWorksheet, fetchWorksheetWithQuestions } from "@/features/practice/data";
import { WorksheetAttemptForm } from "@/features/practice/components/attempt-form";
import { ViewportSection } from "@/shared/ui/viewport-section";
import type { WorksheetSource } from "@/features/practice/types";
import type { QuestionDiagram } from "@/features/practice/types";

function toTitleCase(value: string) {
  return value.replace(/\w\S*/g, (word) => {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}

function getDisplayTitle(params: {
  expectedSource: WorksheetSource;
  title: string;
  topic: string | null;
}) {
  if (params.expectedSource === "static") {
    if (params.topic) {
      return toTitleCase(params.topic);
    }

    const [, staticTopic = params.title] = params.title.split(":");
    return toTitleCase(staticTopic.trim());
  }

  return toTitleCase(params.title);
}

export async function ProblemSetDetailPage({
  worksheetId,
  redirectBasePath
}: {
  worksheetId: string;
  redirectBasePath: string;
}) {
  const user = await requireUser(redirectBasePath);
  const fallbackName = (user.email ?? "user").split("@")[0];
  const [worksheet, attempt, profile] = await Promise.all([
    fetchWorksheetWithQuestions(user.id, worksheetId),
    fetchAttemptByWorksheet(user.id, worksheetId),
    fetchProfile(user.id)
  ]);
  const displayName = profile?.full_name?.trim() || fallbackName;

  if (!worksheet) {
    notFound();
  }

  // Old AI-generated sets stay viewable, but AI marking is gone, so unsubmitted ones are closed.
  const source = (worksheet.source ?? "ai") as WorksheetSource;
  const retired = source === "ai" && !attempt;

  const questions =
    (worksheet.questions as { id: string; prompt: string; order: number; diagram?: QuestionDiagram | null }[] | null) ?? [];
  const sortedQuestions = [...questions].sort((a, b) => a.order - b.order);
  const savedAnswers =
    (attempt?.answers as {
      index: number;
      userAnswer: string;
      feedback: string;
      isCorrect: boolean;
      correctAnswer?: string;
    }[] | null) ?? [];

  const initialAnswers = Object.fromEntries(
    sortedQuestions.map((question) => {
      const match = savedAnswers.find((item) => item.index === question.order);
      return [question.id, match?.userAnswer ?? ""];
    })
  );

  const initialResult = attempt
    ? {
        score: attempt.score,
        details: sortedQuestions.map((question) => {
          const match = savedAnswers.find((item) => item.index === question.order);
          return {
            index: question.order,
            isCorrect: match?.isCorrect ?? false,
            feedback: match?.feedback ?? "",
            correctAnswer: match?.correctAnswer ?? ""
          };
        })
      }
    : null;

  const badgeLabel =
    source === "static"
      ? `${worksheet.subject ?? "Static"} • ${worksheet.education_type ?? "Problem Set"}`
      : `${worksheet.difficulty} difficulty`;

  return (
    <ViewportSection innerClassName="space-y-8">
      <div className="space-y-2">
        <span className="tag">{badgeLabel}</span>
        <h1 className="text-3xl font-semibold">
          {getDisplayTitle({
            expectedSource: source,
            title: worksheet.title,
            topic: worksheet.topic
          })}
        </h1>
      </div>
      {retired ? (
        <p className="rounded-lg border border-white/10 p-4 text-sm text-muted">
          AI practice has been retired, so this problem set can no longer be submitted. Head to
          Practice for curated problem sets.
        </p>
      ) : null}
      <WorksheetAttemptForm
        worksheetId={worksheet.id}
        username={displayName}
        questions={sortedQuestions}
        submitted={Boolean(attempt) || retired}
        initialAnswers={initialAnswers}
        initialResult={initialResult}
      />
    </ViewportSection>
  );
}
