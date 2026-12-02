import type { ProfileDashboardProps } from "@/features/profile/components/dashboard/types";
import { SectionHeading, StatCard } from "@/features/profile/components/dashboard/parts";

export function OverviewTab({ props }: { props: ProfileDashboardProps }) {
  const streak = props.currentStreak;
  const longest = props.longestStreak;
  return (
    <div className="space-y-6">
      <SectionHeading title="Overview" />
      <div>
        <p className="mb-3 text-xs uppercase tracking-widest text-muted">Stats</p>
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Average score" value={`${props.average}%`} />
          <StatCard label="Problem sets generated" value={props.worksheetCount} />
          <StatCard label="Attempts submitted" value={props.attemptCount} />
        </div>
      </div>
      <div>
        <p className="mb-3 text-xs uppercase tracking-widest text-muted">Streaks</p>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card p-5 sm:p-6">
            <p className="text-sm text-muted">Current streak</p>
            <p className="mt-3 text-2xl font-semibold sm:text-3xl">
              {streak}
              <span className="ml-2 text-base font-normal text-muted">
                {streak === 1 ? "day" : "days"}
              </span>
            </p>
            <p className="mt-2 text-xs text-muted">
              {streak === 0
                ? "Submit an attempt today to start your streak."
                : "Keep practicing daily to maintain it."}
            </p>
          </div>
          <div className="card p-5 sm:p-6">
            <p className="text-sm text-muted">Longest streak</p>
            <p className="mt-3 text-2xl font-semibold sm:text-3xl">
              {longest}
              <span className="ml-2 text-base font-normal text-muted">
                {longest === 1 ? "day" : "days"}
              </span>
            </p>
            <p className="mt-2 text-xs text-muted">Your personal best.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
