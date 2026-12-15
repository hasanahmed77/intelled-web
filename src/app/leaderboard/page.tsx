import Link from "next/link";
import { getUser } from "@/features/auth/server";
import { fetchLeaderboard, fetchLeaderboardPosition, type LeaderboardEntry } from "@/features/gamification/data";
import { LEVELS } from "@/features/gamification/types";
import { ViewportSection } from "@/shared/ui/viewport-section";

function levelName(level: number): string {
  return LEVELS[Math.max(0, Math.min(level - 1, LEVELS.length - 1))].name;
}

const RANK_STYLE: Record<number, string> = {
  1: "text-accent font-bold",
  2: "text-zinc-300 font-semibold",
  3: "text-amber-600 font-semibold",
};

function Row({ entry, isMe }: { entry: LeaderboardEntry; isMe: boolean }) {
  return (
    <div
      data-testid={isMe ? "leaderboard-me" : undefined}
      aria-current={isMe ? "true" : undefined}
      className={`card flex items-center gap-4 p-5 ${
        isMe
          ? "border-accent/60 bg-accent/10 shadow-[0_0_0_1px_rgba(252,211,77,0.25),0_18px_40px_rgba(252,211,77,0.08)]"
          : entry.rank <= 3
            ? "border-ink-600"
            : ""
      }`}
    >
      <div className={`w-8 shrink-0 text-center text-lg ${RANK_STYLE[entry.rank] ?? (isMe ? "text-accent font-semibold" : "text-zinc-500")}`}>
        {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : `#${entry.rank}`}
      </div>

      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${
          isMe ? "border-accent bg-accent text-black" : "border-ink-600 bg-ink-900 text-zinc-300"
        }`}
      >
        {entry.display_name.charAt(0).toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <p className={`truncate font-semibold ${isMe ? "text-accent" : ""}`}>{isMe ? "You" : entry.display_name}</p>
        <p className="text-xs text-muted">{levelName(entry.level)}</p>
      </div>

      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-sm font-medium">
          {entry.attempt_count} {entry.attempt_count === 1 ? "set" : "sets"}
        </p>
        <p className="text-xs text-muted">avg {entry.avg_score ?? 0}%</p>
      </div>

      {entry.current_streak > 0 ? (
        <div className="shrink-0 text-right">
          <span className="inline-flex items-center gap-1 rounded-full border border-accent/30 bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
            🔥 {entry.current_streak}d
          </span>
        </div>
      ) : null}
    </div>
  );
}

export default async function LeaderboardPage() {
  const [entries, user] = await Promise.all([fetchLeaderboard(), getUser()]);
  const inTop = !!user && entries.some((e) => e.user_id === user.id);
  const me = user && !inTop ? await fetchLeaderboardPosition(user.id).catch(() => null) : null;

  return (
    <ViewportSection innerClassName="space-y-8 pt-6 pb-20">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">Leaderboard</h1>
        <p className="text-muted">The top 10 students by sets completed, then average score.</p>
      </div>

      {entries.length === 0 && !me ? (
        <div className="card p-8 text-center text-muted">No one is on the board yet. Finish a set to be the first.</div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <Row key={entry.rank} entry={entry} isMe={entry.user_id === user?.id} />
          ))}

          {me && entries.length > 0 ? (
            <>
              <div aria-hidden className="py-1 text-center text-lg leading-none tracking-[0.4em] text-zinc-600">
                ···
              </div>
              <Row entry={me} isMe />
            </>
          ) : me ? (
            <Row entry={me} isMe />
          ) : user && !inTop ? (
            <div className="rounded-xl border border-dashed border-accent/40 p-5 text-center text-sm text-zinc-300">
              Finish a set to join the leaderboard.{" "}
              <Link href="/practice" className="font-medium text-accent hover:underline">
                Start practising
              </Link>
            </div>
          ) : null}
        </div>
      )}

      <p className="text-center text-xs text-muted">Rankings update every time a student finishes a set.</p>
    </ViewportSection>
  );
}
