import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/server";
import { canPractisePaidSets, isFreeDifficulty } from "@/features/billing/access";
import { PAID_SETS_TEXT, PaidLock } from "@/features/worksheets/components/paid-lock";
import { WorksheetForm } from "@/features/worksheets/components/worksheet-form";
import { WorksheetHeader } from "@/features/worksheets/components/worksheet-header";
import { fetchProgress, fetchWorksheet } from "@/features/worksheets/data";
import { attemptPath, DIFFICULTY_LABEL, topicPath, worksheetPath } from "@/features/worksheets/paths";
import { ViewportSection } from "@/shared/ui/viewport-section";

export default async function WorksheetPage({ params }: { params: Promise<{ worksheetId: string }> }) {
  const { worksheetId } = await params;
  const user = await requireUser(worksheetPath(worksheetId));
  const worksheet = await fetchWorksheet(worksheetId);
  if (!worksheet) notFound();
  if (!isFreeDifficulty(worksheet.difficulty) && !(await canPractisePaidSets(user))) {
    return (
      <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
        <WorksheetHeader worksheet={worksheet} subjectName={worksheet.subjectName} paperName={worksheet.paperName} topicLabel={worksheet.topicLabel} />
        <PaidLock
          testId="worksheet-locked"
          title={`${DIFFICULTY_LABEL[worksheet.difficulty]} sets are part of the paid plans`}
          body={PAID_SETS_TEXT}
          backHref={`${topicPath(worksheet.subjectId, worksheet.paper, worksheet.topicId)}?mode=choose`}
          backLabel="Practise Easy sets"
        />
      </ViewportSection>
    );
  }
  const progress = (await fetchProgress(user.id, [worksheet.id]))[worksheet.id];

  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <WorksheetHeader worksheet={worksheet} subjectName={worksheet.subjectName} paperName={worksheet.paperName} topicLabel={worksheet.topicLabel} />
      <p className="text-muted">
        {worksheet.questions.length} questions · {worksheet.marks} marks. Answer every part, then submit to see your marks, the mark scheme and worked
        explanations.
      </p>
      {progress ? (
        <p className="card p-4 text-sm" data-testid="previous-attempts">
          You&apos;ve tried this {progress.attempts === 1 ? "once" : `${progress.attempts} times`}. Best {progress.best.awarded}/{progress.best.available},
          latest{" "}
          <Link className="text-accent underline" href={attemptPath(progress.latest.id)}>
            {progress.latest.awarded}/{progress.latest.available}
          </Link>
          . This is a new try.
        </p>
      ) : null}
      <WorksheetForm worksheetId={worksheet.id} questions={worksheet.questions} />
    </ViewportSection>
  );
}
