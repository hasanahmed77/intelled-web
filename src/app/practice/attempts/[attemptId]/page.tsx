import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { AttemptResults } from "@/features/worksheets/components/attempt-results";
import { WorksheetHeader } from "@/features/worksheets/components/worksheet-header";
import { fetchAnswerKeys, fetchAttempt, fetchProgress, fetchWorksheet } from "@/features/worksheets/data";
import { attemptPath, topicPath, worksheetPath } from "@/features/worksheets/paths";
import { ViewportSection } from "@/shared/ui/viewport-section";

type Params = Promise<{ attemptId: string }>;

export default async function AttemptPage({ params }: { params: Params }) {
  const { attemptId } = await params;
  const user = await requireUser(attemptPath(attemptId));
  // own attempts only (RLS and an explicit user check)
  const attempt = await fetchAttempt(user.id, attemptId);
  if (!attempt) notFound();
  const worksheetId = attempt.worksheetId;
  const worksheet = await fetchWorksheet(worksheetId);
  if (!worksheet) notFound();

  // the student has submitted this worksheet, so the mark scheme can be shown
  const [keys, progress] = await Promise.all([
    fetchAnswerKeys(worksheet.questions.map((q) => q.id)),
    fetchProgress(user.id, [worksheetId])
  ]);
  const p = progress[worksheetId];
  const percent = Math.round((100 * attempt.awarded) / attempt.available);
  const isLatest = p?.latest.id === attempt.id;

  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <WorksheetHeader
        worksheet={worksheet}
        subjectName={worksheet.subjectName}
        paperName={worksheet.paperName}
        topicLabel={worksheet.topicLabel}
        title={`Worksheet ${worksheet.number}: results`}
      />
      <div className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="text-4xl font-semibold" data-testid="attempt-score">
            {attempt.awarded}/{attempt.available}
          </p>
          <p className="text-sm text-muted">
            {percent}% · submitted {new Date(attempt.submittedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            {isLatest ? "" : " (an earlier try)"}
          </p>
          {p && p.attempts > 1 ? (
            <p className="text-sm text-muted" data-testid="best-latest">
              Best {p.best.awarded}/{p.best.available} · latest {p.latest.awarded}/{p.latest.available} · {p.attempts} tries
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="button" href={topicPath(worksheet.subjectId, worksheet.paper, worksheet.topicId)}>
            More worksheets
          </Link>
          <Link className="button button-primary" href={worksheetPath(worksheet.id)}>
            Try again
          </Link>
        </div>
      </div>
      <AttemptResults attempt={attempt} questions={worksheet.questions} keys={keys} />
    </ViewportSection>
  );
}
