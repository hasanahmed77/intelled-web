import type { SubjectProgressItem, TopicProgressItem } from "@/features/profile/components/dashboard/types";

export function toTitleCase(value: string) {
  return value.replace(/[A-Za-z0-9/]+/g, (word) => {
    if (word.includes("/")) {
      return word
        .split("/")
        .map((part) => (part.length <= 2 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()))
        .join("/");
    }

    if (word.length <= 2 && word === word.toUpperCase()) {
      return word;
    }

    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}

export function SectionHeading({ title, meta }: { title: string; meta?: string }) {
  return (
    <div className="flex flex-col gap-2 border-b border-ink-800 pb-3 sm:flex-row sm:items-center sm:justify-between">
      <h2 className="text-lg font-semibold">{title}</h2>
      {meta && <span className="text-sm text-muted sm:text-right">{meta}</span>}
    </div>
  );
}

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card p-5 sm:p-6">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-3 text-2xl font-semibold sm:text-3xl">{value}</p>
    </div>
  );
}

export function getRemainingDaysLabel(periodEnd: string | null) {
  if (!periodEnd) {
    return null;
  }

  const now = new Date();
  const end = new Date(periodEnd);
  const diffMs = end.getTime() - now.getTime();
  const daysRemaining = Math.max(Math.ceil(diffMs / (1000 * 60 * 60 * 24)), 0);

  if (daysRemaining === 0) {
    return "ends today";
  }

  return `${daysRemaining} day${daysRemaining === 1 ? "" : "s"} left`;
}

export const CIRCLE_R = 40;
export const CIRCLE_C = 2 * Math.PI * CIRCLE_R; // ≈ 251.3

export function CircleProgress({
  pct,
  label,
  sublabel,
  color = "accent",
}: {
  pct: number;
  label: string;
  sublabel?: string;
  color?: "accent" | "green";
}) {
  const offset = CIRCLE_C * (1 - Math.min(pct, 100) / 100);
  const stroke = color === "green" ? "#4ade80" : "rgb(var(--color-accent, 255 214 10))";
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <svg width="96" height="96" viewBox="0 0 96 96" className="-rotate-90">
          <circle
            cx="48" cy="48" r={CIRCLE_R}
            fill="none"
            stroke="currentColor"
            strokeWidth="7"
            className="text-ink-800"
          />
          <circle
            cx="48" cy="48" r={CIRCLE_R}
            fill="none"
            stroke={stroke}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={CIRCLE_C}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 0.6s cubic-bezier(0.22,1,0.36,1)" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-bold leading-none">{pct}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold">{label}</p>
        {sublabel && <p className="mt-0.5 text-xs text-muted">{sublabel}</p>}
      </div>
    </div>
  );
}


export const MASTERY_STYLES: Record<SubjectProgressItem["masteryLevel"], string> = {
  beginner: "border-zinc-700 text-zinc-300",
  avg: "border-sky-500/40 text-sky-300",
  great: "border-accent/40 text-accent",
  master: "border-emerald-500/40 text-emerald-300"
};

export function toDisplayDifficulty(value: "easy" | "medium" | "hard") {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function getNextMilestone(topic: TopicProgressItem) {
  if (topic.masteryLevel === "master") {
    return "Top level reached.";
  }

  if (topic.masteryLevel === "great") {
    const remaining = Math.max(5 - topic.hardPerfectCount, 0);
    return remaining === 1
      ? "1 more hard perfect score to reach Master."
      : `${remaining} more hard perfect scores to reach Master.`;
  }

  if (topic.masteryLevel === "avg") {
    const remaining = Math.max(3 - topic.hardHighScoreCount, 0);
    return remaining === 1
      ? "1 more hard 90%+ score to reach Great."
      : `${remaining} more hard 90%+ scores to reach Great.`;
  }

  const remaining = Math.max(3 - topic.mediumHighScoreCount, 0);
  return remaining === 1
    ? "1 more medium 90%+ score to reach Avg."
    : `${remaining} more medium 90%+ scores to reach Avg.`;
}
