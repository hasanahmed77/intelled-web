import Link from "next/link";
import { DIFFICULTIES, type Difficulty } from "@/features/content/template";
import { percent, scoreTone } from "@/features/worksheets/components/score-tone";
import { isFreeDifficulty } from "@/features/billing/plan-access";
import { PAID_SETS_TEXT } from "@/features/worksheets/components/paid-lock";
import { DIFFICULTY_LABEL, worksheetPath } from "@/features/worksheets/paths";
import type { WorksheetProgress, WorksheetSummary } from "@/features/worksheets/types";

/**
 * One row per difficulty: how far you've got, then the sets as numbered tiles coloured by your best score.
 * Without a paid plan, Medium and Hard rows are locked and link to the plans.
 */
export function ChooseSets({
  worksheets,
  progress,
  level,
  paid
}: {
  worksheets: WorksheetSummary[];
  progress: Record<string, WorksheetProgress>;
  level: Difficulty | null;
  paid: boolean;
}) {
  return (
    <div className="space-y-4">
      {paid ? null : (
        <p className="card flex flex-wrap items-center justify-between gap-3 p-4 text-sm text-muted" data-testid="free-plan-note">
          <span>{PAID_SETS_TEXT}</span>
          <Link href="/pricing" className="text-accent underline">
            See pricing
          </Link>
        </p>
      )}
      {DIFFICULTIES.map((difficulty) => {
        const list = worksheets.filter((w) => w.difficulty === difficulty);
        if (list.length === 0) return null;
        const locked = !paid && !isFreeDifficulty(difficulty);
        const tried = list.filter((w) => progress[w.id]);
        const average = tried.length
          ? Math.round(tried.reduce((sum, w) => sum + percent(progress[w.id].best), 0) / tried.length)
          : null;
        return (
          <section key={difficulty} className="card space-y-4 p-5" data-testid={`difficulty-${difficulty}`}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-3">
                <h2 className="text-lg font-semibold">{DIFFICULTY_LABEL[difficulty]}</h2>
                {difficulty === level ? (
                  <span className="rounded-full border border-accent/40 px-2 py-0.5 text-[11px] text-accent">Your level</span>
                ) : null}
                {locked ? <span className="rounded-full border border-ink-600 px-2 py-0.5 text-[11px] text-muted">🔒 Paid plans</span> : null}
              </div>
              <p className="text-sm text-muted">
                {tried.length} of {list.length} tried
                {average !== null ? ` · average best ${average}%` : ""}
              </p>
            </div>
            <div className="h-1 overflow-hidden rounded-full bg-ink-800" aria-hidden>
              <div className="h-full rounded-full bg-accent/70" style={{ width: `${(100 * tried.length) / list.length}%` }} />
            </div>
            <ul className="grid grid-cols-5 gap-2 sm:grid-cols-10">
              {list.map((w) => {
                const p = progress[w.id];
                const best = p ? percent(p.best) : null;
                const title = locked
                  ? `Set ${w.number}: comes with full access`
                  : p
                    ? `Set ${w.number}: best ${p.best.awarded}/${p.best.available}, latest ${p.latest.awarded}/${p.latest.available}${p.attempts > 1 ? `, ${p.attempts} tries` : ""}`
                    : `Set ${w.number}: ${w.marks} marks, not started`;
                return (
                  <li key={w.id}>
                    <Link
                      href={locked ? "/pricing" : worksheetPath(w.id)}
                      title={title}
                      aria-label={title}
                      className={`flex h-16 flex-col items-center justify-center rounded-xl border transition ${locked ? "border-ink-800 text-muted opacity-60" : scoreTone(p ? p.best.awarded / p.best.available : null)}`}
                      data-testid={`worksheet-${w.id}`}
                      data-tries={p?.attempts ?? 0}
                      data-locked={locked ? "true" : undefined}
                    >
                      <span className="text-lg font-semibold leading-none">{w.number}</span>
                      <span className="mt-1 text-[11px] leading-none opacity-80">{locked ? "🔒" : best === null ? `${w.marks} marks` : `${best}%`}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      <p className="flex flex-wrap gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500/70" /> 75% or more</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-amber-500/70" /> 40–74%</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-red-500/70" /> under 40%</span>
        <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-ink-600" /> not started</span>
      </p>
    </div>
  );
}
