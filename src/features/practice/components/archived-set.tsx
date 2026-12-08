import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { QuestionDiagramView } from "@/features/practice/components/question-diagram";
import { fetchAttemptByWorksheet, fetchWorksheetWithQuestions } from "@/features/practice/data";
import type { QuestionDiagram, WorksheetSource } from "@/features/practice/types";
import { cataloguePath } from "@/features/worksheets/paths";
import { MathText } from "@/shared/ui/math-text";
import { ViewportSection } from "@/shared/ui/viewport-section";

type Question = { id: string; prompt: string; order: number; diagram?: QuestionDiagram | null };
type SavedAnswer = { index: number; userAnswer: string; feedback: string; isCorrect: boolean; correctAnswer?: string };

function titleCase(value: string) {
  return value.replace(/\w\S*/g, (word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase());
}

function displayTitle(source: WorksheetSource, title: string, topic: string | null) {
  if (source === "static") return titleCase(topic ?? (title.split(":")[1] ?? title).trim());
  return titleCase(title);
}

/**
 * A legacy (AI or curated) set from before the restructure, read-only (L-1):
 * the questions, and the student's answers and marks if they submitted it.
 */
export async function ArchivedSet({ worksheetId }: { worksheetId: string }) {
  const user = await requireUser(`/practice/${worksheetId}`);
  const [worksheet, attempt] = await Promise.all([
    fetchWorksheetWithQuestions(user.id, worksheetId),
    fetchAttemptByWorksheet(user.id, worksheetId)
  ]);
  if (!worksheet) notFound();

  const source = (worksheet.source ?? "ai") as WorksheetSource;
  const questions = [...((worksheet.questions as Question[] | null) ?? [])].sort((a, b) => a.order - b.order);
  const answers = (attempt?.answers as SavedAnswer[] | null) ?? [];
  const label = source === "static" ? `${worksheet.subject ?? "Curated"} · ${worksheet.education_type ?? "Problem set"}` : "AI problem set";

  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <Link href="/profile?tab=sets" className="text-sm text-muted hover:text-accent">
          ← Archived sets
        </Link>
        <p className="text-xs uppercase tracking-widest text-muted">
          Archived · {label}
          {worksheet.created_at ? ` · ${new Date(worksheet.created_at).toLocaleDateString("en-GB", { dateStyle: "medium" })}` : ""}
        </p>
        <h1 className="text-3xl font-semibold">{displayTitle(source, worksheet.title, worksheet.topic)}</h1>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-4 p-5" data-testid="archived-notice">
        <div>
          {attempt ? (
            <p className="text-4xl font-semibold" data-testid="archived-score">
              {attempt.score}%
            </p>
          ) : null}
          <p className="text-sm text-muted">
            {attempt
              ? "This set is from before the new worksheets. Your answers and marks are kept here."
              : "This set is from before the new worksheets and wasn't submitted. It can't be submitted any more."}
          </p>
        </div>
        <Link className="button-primary" href={cataloguePath()}>
          Practise with new worksheets
        </Link>
      </div>

      <ol className="space-y-4">
        {questions.map((question, i) => {
          const answer = answers.find((a) => a.index === question.order);
          const feedback = (answer?.feedback ?? "").trim();
          return (
            <li key={question.id} className="card space-y-3 p-5" data-testid="archived-question">
              <p className="text-sm font-semibold text-muted">Question {i + 1}</p>
              <MathText content={question.prompt} className="text-lg" />
              {question.diagram ? <QuestionDiagramView diagram={question.diagram} /> : null}
              {answer ? (
                <div className="space-y-2 border-t border-ink-700 pt-3 text-sm">
                  {/* div, not p: MathText renders a div, which a p can't contain (hydration error) */}
                  <div>
                    <span className={answer.isCorrect ? "text-emerald-400" : "text-rose-400"}>
                      {answer.isCorrect ? "Correct" : "Incorrect"}
                    </span>
                    {" · Your answer: "}
                    <MathText content={answer.userAnswer || "(blank)"} className="inline" />
                  </div>
                  {!answer.isCorrect && answer.correctAnswer?.trim() ? (
                    <div className="text-muted">
                      Answer: <MathText content={answer.correctAnswer} className="inline" />
                    </div>
                  ) : null}
                  {feedback && !(answer.isCorrect && feedback.toLowerCase() === "correct.") ? (
                    <MathText content={feedback} className="text-muted" />
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </ViewportSection>
  );
}
