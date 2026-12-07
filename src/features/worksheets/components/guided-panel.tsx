import Link from "next/link";
import { DIFFICULTIES } from "@/features/content/template";
import { percent, scoreTone } from "@/features/worksheets/components/score-tone";
import { pathStatus } from "@/features/worksheets/path-text";
import { DIFFICULTY_LABEL, worksheetPath } from "@/features/worksheets/paths";
import { barFor, RULES, type GuidedPath } from "@/features/worksheets/progression";
import type { WorksheetProgress, WorksheetSummary } from "@/features/worksheets/types";

const STEPS = [...DIFFICULTIES.map((d) => DIFFICULTY_LABEL[d]), "Mastered"];

/** Where the student is on the path, how close to moving on, and one button for the next set. */
export function GuidedPanel({
  path,
  worksheets,
  progress,
  questionsPerWorksheet
}: {
  path: GuidedPath;
  worksheets: WorksheetSummary[];
  progress: Record<string, WorksheetProgress>;
  questionsPerWorksheet: number;
}) {
  const current = path.mastered ? STEPS.length - 1 : DIFFICULTIES.indexOf(path.level);
  const next = path.next ? worksheets.find((w) => w.id === path.next!.id) : undefined;
  const nextBest = next && progress[next.id] ? percent(progress[next.id].best) : null;

  return (
    <div className="space-y-6" data-testid="guided">
      <section className="card space-y-6 p-6">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-widest text-muted">Your level</p>
          <h2 className="text-3xl font-semibold" data-testid="guided-level">
            {path.mastered ? "Mastered" : DIFFICULTY_LABEL[path.level]}
          </h2>
          <p className="text-muted" data-testid="guided-status">{pathStatus(path)}</p>
        </div>

        <ol className="flex items-center" aria-label="Path">
          {STEPS.map((label, i) => {
            const done = i < current;
            const here = i === current;
            return (
              <li key={label} className={`flex items-center ${i < STEPS.length - 1 ? "flex-1" : ""}`}>
                <div className="flex flex-col items-center gap-1.5">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold ${
                      done
                        ? "border-accent bg-accent text-ink-950"
                        : here
                          ? "border-accent text-accent ring-4 ring-accent/15"
                          : "border-ink-700 text-muted"
                    }`}
                    aria-current={here ? "step" : undefined}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <span className={`text-xs ${here ? "text-white" : "text-muted"}`}>{label}</span>
                </div>
                {i < STEPS.length - 1 ? <span className={`mx-2 mb-5 h-px flex-1 ${done ? "bg-accent/70" : "bg-ink-700"}`} /> : null}
              </li>
            );
          })}
        </ol>

        {path.mastered ? null : (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-muted">In a row at {Math.round(barFor(path.level) * 100)}%+</span>
              <span className="flex gap-1" aria-label={`${path.streak} of ${RULES.UP_STREAK}`}>
                {Array.from({ length: RULES.UP_STREAK }, (_, i) => (
                  <span key={i} className={`h-2.5 w-6 rounded-full ${i < path.streak ? "bg-accent" : "bg-ink-700"}`} />
                ))}
              </span>
            </div>
            {path.recent.length ? (
              <div className="flex items-center gap-2">
                <span className="text-muted">Recent</span>
                {path.recent.map((r, i) => (
                  <span key={i} className={`rounded-md border px-1.5 py-0.5 text-xs ${scoreTone(r)}`}>
                    {Math.round(r * 100)}%
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>

      {next ? (
        <section className="card flex flex-wrap items-center justify-between gap-4 border-accent/40 p-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-accent">{path.nextIsReview ? "Review" : "Next up"}</p>
            <p className="text-xl font-semibold">
              {DIFFICULTY_LABEL[next.difficulty]} · Set {next.number}
            </p>
            <p className="text-sm text-muted">
              {questionsPerWorksheet} questions · {next.marks} marks
              {path.nextIsReview && nextBest !== null ? ` · your best so far ${nextBest}%` : ""}
            </p>
            {path.nextIsReview ? (
              <p className="text-sm text-muted">You&apos;ve tried every {DIFFICULTY_LABEL[next.difficulty]} set, so this is the one you found hardest.</p>
            ) : null}
          </div>
          <Link href={worksheetPath(next.id)} className="button button-primary px-8" data-testid="guided-start">
            {path.nextIsReview ? "Redo this set" : "Start"}
          </Link>
        </section>
      ) : (
        <p className="card p-6 text-muted">No {DIFFICULTY_LABEL[path.level]} sets are published for this topic yet.</p>
      )}
    </div>
  );
}
