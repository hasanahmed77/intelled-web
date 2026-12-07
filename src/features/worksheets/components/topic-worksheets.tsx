import Link from "next/link";
import { DIFFICULTIES } from "@/features/content/template";
import { DIFFICULTY_LABEL, worksheetPath } from "@/features/worksheets/paths";
import type { WorksheetProgress, WorksheetSummary } from "@/features/worksheets/types";

const score = (s: { awarded: number; available: number }) => `${s.awarded}/${s.available}`;

function Status({ progress }: { progress?: WorksheetProgress }) {
  if (!progress) return <span className="text-xs text-muted">Not started</span>;
  return (
    <span className="space-y-0.5 text-xs">
      <span className="block text-accent">Best {score(progress.best)}</span>
      <span className="block text-muted">
        Latest {score(progress.latest)}
        {progress.attempts > 1 ? ` · ${progress.attempts} tries` : ""}
      </span>
    </span>
  );
}

/** Worksheets 1–10 for each difficulty, with done / score / not started. */
export function TopicWorksheets({
  worksheets,
  progress
}: {
  worksheets: WorksheetSummary[];
  progress: Record<string, WorksheetProgress>;
}) {
  return (
    <div className="space-y-8">
      {DIFFICULTIES.map((difficulty) => {
        const list = worksheets.filter((w) => w.difficulty === difficulty);
        if (list.length === 0) return null;
        return (
          <section key={difficulty} className="space-y-3" data-testid={`difficulty-${difficulty}`}>
            <h2 className="text-xl font-semibold">{DIFFICULTY_LABEL[difficulty]}</h2>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              {list.map((w) => (
                <li key={w.id}>
                  <Link
                    href={worksheetPath(w.id)}
                    className="card flex h-full flex-col justify-between gap-3 p-4 transition hover:border-accent"
                    data-testid={`worksheet-${w.id}`}
                  >
                    <span>
                      <span className="block font-semibold">Worksheet {w.number}</span>
                      <span className="block text-xs text-muted">{w.marks} marks</span>
                    </span>
                    <Status progress={progress[w.id]} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
