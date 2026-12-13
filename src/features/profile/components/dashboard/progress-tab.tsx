import Link from "next/link";
import type { ProfileDashboardProps } from "@/features/profile/components/dashboard/types";
import { CircleProgress, SectionHeading } from "@/features/profile/components/dashboard/parts";

const LEVEL_LABEL = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;

export function ProgressTab({ props }: { props: ProfileDashboardProps }) {
  return (
    <div className="space-y-6">
      <SectionHeading title="Progress" />

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Level card */}
        <div className="card flex flex-col items-center gap-4 p-5 sm:p-6">
          <p className="self-start text-xs uppercase tracking-widest text-muted">Level</p>
          <CircleProgress
            pct={props.progressPct}
            label={props.levelName}
            sublabel={`Level ${props.levelNumber} of 9`}
            color="accent"
          />
          <div className="w-full space-y-1 border-t border-ink-800 pt-4 text-center">
            <p className="text-sm font-semibold">{props.totalXp.toLocaleString()} XP</p>
            {props.nextLevelName ? (
              <p className="text-xs text-muted">
                {props.xpIntoLevel} / {props.xpNeededForNext} XP to {props.nextLevelName}
              </p>
            ) : (
              <p className="text-xs text-muted">Max level reached</p>
            )}
          </div>
          <p className="text-center text-xs text-muted">
            +10 XP for each new set, up to +10 more from your score. A retry earns XP for beating your best.
          </p>
        </div>

        {/* Weekly challenge card */}
        <div className="card flex flex-col items-center gap-4 p-5 sm:p-6">
          <div className="flex w-full items-center justify-between">
            <p className="text-xs uppercase tracking-widest text-muted">Weekly Challenge</p>
            {props.challengeCompleted ? (
              <span className="rounded-full border border-green-500/40 px-2 py-0.5 text-[10px] uppercase tracking-widest text-green-400">
                Done
              </span>
            ) : (
              <span className="rounded-full border border-ink-700 px-2 py-0.5 text-[10px] uppercase tracking-widest text-zinc-500">
                Active
              </span>
            )}
          </div>
          <CircleProgress
            pct={props.challengePct}
            label={props.weeklyChallenge.title}
            sublabel={`${props.challengeDone} / ${props.weeklyChallenge.goal}`}
            color={props.challengeCompleted ? "green" : "accent"}
          />
          <div className="w-full border-t border-ink-800 pt-4">
            <p className="text-center text-xs text-muted">{props.weeklyChallenge.description}</p>
          </div>
          <p className="text-center text-xs text-muted">
            Resets every Monday. Earn the Weekly Warrior badge on completion.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <SectionHeading title="Topics" meta={props.showLevels ? "Your level in guided practice" : "Sets tried in each topic"} />
        {props.topics.length === 0 ? (
          <div className="card p-8 text-center text-sm text-muted">
            Try a worksheet in any topic to see your progress here.{" "}
            <Link href="/practice" className="text-accent underline underline-offset-4">
              Go to Practice
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 xl:grid-cols-2" data-testid="topic-progress">
            {props.topics.map((topic) => (
              <Link key={topic.key} href={topic.href} className="card group flex items-center justify-between gap-4 p-4 transition hover:border-accent sm:p-5">
                <div className="min-w-0 space-y-1">
                  <p className="text-[11px] uppercase tracking-widest text-muted">
                    {topic.subjectName} · {topic.paperName}
                  </p>
                  <p className="font-semibold transition group-hover:text-accent">{topic.label}</p>
                  <p className="text-xs text-muted">
                    {topic.done} of {topic.total} sets tried
                  </p>
                </div>
                {props.showLevels ? (
                  <span
                    className={`shrink-0 rounded-full border px-3 py-1 text-xs uppercase tracking-widest ${
                      topic.mastered ? "border-accent/60 text-accent" : "border-ink-700 text-zinc-300"
                    }`}
                  >
                    {topic.mastered ? "Mastered" : LEVEL_LABEL[topic.level]}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
