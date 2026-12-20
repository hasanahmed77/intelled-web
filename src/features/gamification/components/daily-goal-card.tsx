import { setDailyGoalAction } from "@/features/gamification/actions";
import { DAILY_GOALS, dailyProgress } from "@/features/gamification/daily-goal";
import { ProgressRing } from "@/shared/ui/progress-ring";

/** GM-3: today's XP against the goal, and the four goals to choose from. */
export function DailyGoalCard({ xp, goal }: { xp: number; goal: number }) {
  const p = dailyProgress(xp, goal);
  return (
    <div id="daily-goal" className="card scroll-mt-28 p-5 sm:p-6" data-testid="daily-goal-card">
      <div className="flex items-center gap-5">
        <ProgressRing ratio={p.ratio} size={72} stroke={6}>
          <span className={`text-sm font-semibold ${p.met ? "text-accent" : "text-zinc-100"}`}>{p.met ? "✓" : `${Math.round(p.ratio * 100)}%`}</span>
        </ProgressRing>
        <div className="min-w-0">
          <p className="text-sm text-muted">Daily goal</p>
          <p className="mt-1 text-2xl font-semibold">
            {p.xp}
            <span className="ml-1 text-base font-normal text-muted">/ {p.goal} XP today</span>
          </p>
          <p className="mt-1 text-xs text-muted">{p.met ? "Goal met. Come back tomorrow to keep it going." : `${p.goal - p.xp} XP to go. A first try at a set earns 10–20 XP.`}</p>
        </div>
      </div>
      <form action={setDailyGoalAction} className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {DAILY_GOALS.map((g) => {
          const active = g.xp === p.goal;
          return (
            <button
              key={g.id}
              type="submit"
              name="goal"
              value={g.xp}
              aria-pressed={active}
              className={`rounded-xl border px-3 py-2 text-left text-xs transition hover:border-accent/60 ${active ? "border-accent bg-accent/10 text-accent" : "border-ink-700 text-zinc-300"}`}
            >
              <span className="block text-sm font-semibold">{g.label}</span>
              <span className="block">{g.xp} XP · {g.hint.toLowerCase()}</span>
            </button>
          );
        })}
      </form>
    </div>
  );
}
