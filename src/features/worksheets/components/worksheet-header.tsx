import Link from "next/link";
import { DIFFICULTY_LABEL, topicPath } from "@/features/worksheets/paths";
import type { WorksheetSummary } from "@/features/worksheets/types";

export function WorksheetHeader({
  worksheet,
  subjectName,
  paperName,
  topicLabel,
  title
}: {
  worksheet: WorksheetSummary;
  subjectName: string;
  paperName: string;
  topicLabel: string;
  title?: string;
}) {
  return (
    <div className="space-y-2">
      <Link href={topicPath(worksheet.subjectId, worksheet.paper, worksheet.topicId)} className="text-sm text-muted hover:text-accent">
        ← {topicLabel}
      </Link>
      <p className="text-xs uppercase tracking-widest text-muted">
        {subjectName} · {paperName} · {DIFFICULTY_LABEL[worksheet.difficulty]}
      </p>
      <h1 className="text-3xl font-semibold">{title ?? `${topicLabel}: worksheet ${worksheet.number}`}</h1>
    </div>
  );
}
