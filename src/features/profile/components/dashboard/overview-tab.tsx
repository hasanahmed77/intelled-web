import type { ProfileDashboardProps } from "@/features/profile/components/dashboard/types";
import { SectionHeading, StatCard } from "@/features/profile/components/dashboard/parts";
import { DailyGoalCard } from "@/features/gamification/components/daily-goal-card";
import { CrownIcon } from "@/features/gamification/components/topic-crown";
import { CROWNS, CROWN_LABEL } from "@/features/gamification/crowns";

export function OverviewTab({ props }: { props: ProfileDashboardProps }) {
  const streak = props.currentStreak;
  const longest = props.longestStreak;
  return (
    <div className="space-y-6">
      <SectionHeading title="Overview" />
      <DailyGoalCard xp={props.dailyXp} goal={props.dailyGoal} />
      {props.showLevels ? (
        <div>
          <p className="mb-3 text-xs uppercase tracking-widest text-muted">Crowns</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="crown-counts">
            {CROWNS.map((crown) => (
              <div key={crown} className="card flex items-center gap-3 p-4">
                <CrownIcon crown={crown} className="h-6 w-6" />
                <div>
                  <p className="text-xl font-semibold">{props.crowns[crown]}</p>
                  <p className="text-xs text-muted">{CROWN_LABEL[crown]}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      <div>
        <p className="mb-3 text-xs uppercase tracking-widest text-muted">Stats</p>
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard label="Average score" value={`${props.average}%`} />
          <StatCard label="Sets completed" value={props.setsCompleted} />
          <StatCard label="Topics started" value={props.topicsStarted} />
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
