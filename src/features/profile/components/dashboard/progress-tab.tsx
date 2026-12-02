import type { ProfileDashboardProps } from "@/features/profile/components/dashboard/types";
import {
  CircleProgress,
  MASTERY_STYLES,
  SectionHeading,
  getNextMilestone,
  toDisplayDifficulty
} from "@/features/profile/components/dashboard/parts";

export function ProgressTab({
  props,
  openSubjects,
  toggleSubject
}: {
  props: ProfileDashboardProps;
  openSubjects: Record<string, boolean>;
  toggleSubject: (subjectKey: string) => void;
}) {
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
            +10 XP per attempt, up to +10 bonus from score.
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
        <SectionHeading
          title="Subject progression"
          meta="Curated practice topics only"
        />
        {props.subjectProgress.length === 0 ? (
          <div className="card p-8 text-center text-sm text-muted">
            Start solving curated topic worksheets to build subject progression.
          </div>
        ) : (
          <div className="space-y-4">
            {props.subjectProgress.map((subject) => (
              <div key={`${subject.educationType}-${subject.subject}`} className="card overflow-hidden p-5 sm:p-6">
                <button
                  type="button"
                  onClick={() => toggleSubject(`${subject.educationType}-${subject.subject}`)}
                  className="flex w-full flex-col gap-3 text-left sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-xs uppercase tracking-widest text-muted">{subject.educationType}</p>
                    <p className="mt-1 text-lg font-semibold">{subject.displaySubject}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs uppercase tracking-widest ${MASTERY_STYLES[subject.masteryLevel]}`}>
                      {subject.masteryLevel}
                    </span>
                    <span className="text-xl text-muted">
                      {(openSubjects[`${subject.educationType}-${subject.subject}`] ?? false) ? "−" : "+"}
                    </span>
                  </div>
                </button>
                {(openSubjects[`${subject.educationType}-${subject.subject}`] ?? false) ? (
                  <div className="space-y-3 border-t border-ink-800 pt-4 mt-4">
                    {subject.topics.map((topic) => (
                      <div
                        key={topic.topicKey}
                        className="flex flex-col gap-3 rounded-2xl border border-ink-800 bg-ink-900/50 p-4"
                      >
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                          <div className="space-y-1">
                            <p className="font-medium">{topic.displayTopic}</p>
                            <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-widest text-muted">
                              <span>Current level: {toDisplayDifficulty(topic.recommendedDifficulty)}</span>
                              <span>
                                {topic.totalAttempts} {topic.totalAttempts === 1 ? "attempt" : "attempts"}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 text-xs text-muted">
                            <span className={`rounded-full border px-2.5 py-1 ${MASTERY_STYLES[topic.masteryLevel]}`}>
                              {topic.masteryLevel}
                            </span>
                            <span className="rounded-full border border-ink-700 px-2.5 py-1">
                              Medium 90+: {topic.mediumHighScoreCount}
                            </span>
                            <span className="rounded-full border border-ink-700 px-2.5 py-1">
                              Hard 90+: {topic.hardHighScoreCount}
                            </span>
                            <span className="rounded-full border border-ink-700 px-2.5 py-1">
                              Hard 100: {topic.hardPerfectCount}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs italic text-muted">{getNextMilestone(topic)}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
