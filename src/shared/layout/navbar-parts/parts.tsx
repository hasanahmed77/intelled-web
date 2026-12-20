import Link from "next/link";
import type { MouseEvent } from "react";
import type { UserNotification } from "@/features/notifications/data";
import { ProgressRing } from "@/shared/ui/progress-ring";

export const practiceTooltip = "Sign in to practice, legend.";

export function desktopNavClass(active: boolean) {
  return `transition hover:text-accent ${
    active ? "text-accent underline decoration-accent/80 underline-offset-8" : "text-zinc-300"
  }`;
}

export function mobileNavClass(active: boolean) {
  return `rounded-lg px-3 py-2 transition ${
    active ? "bg-ink-900 text-accent" : "text-zinc-200 hover:bg-ink-900/70"
  }`;
}

function CrackOverlay() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <path d="M17 1 L19 9 L23 7 L20 17 L29 13 L25 23 L35 22" stroke="white" strokeWidth="0.6" strokeOpacity="0.35" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M25 23 L28 30 L32 33" stroke="white" strokeWidth="0.5" strokeOpacity="0.25" strokeLinecap="round" />
      <path d="M20 17 L13 22 L7 35" stroke="white" strokeWidth="0.5" strokeOpacity="0.28" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M19 9 L11 5 L5 9" stroke="white" strokeWidth="0.4" strokeOpacity="0.2" strokeLinecap="round" />
    </svg>
  );
}

export function NotificationBell({
  unreadCount,
  open,
  onClick
}: {
  unreadCount: number;
  open: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative flex h-9 w-9 items-center justify-center rounded-full border bg-ink-900/70 text-sm transition hover:border-accent hover:text-accent ${
        unreadCount > 0 ? "profile-fire-aura" : "border-zinc-600 text-zinc-300"
      } ${
        open ? "border-accent text-accent" : ""
      }`}
      aria-label="Open notifications"
    >
      <span aria-hidden="true">🔔</span>
      {unreadCount > 0 ? (
        <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold leading-none text-black">
          {unreadCount}
        </span>
      ) : null}
    </button>
  );
}

/** Profile circle with the streak badge; shows a crack when there's no streak. */
export function ProfileAvatar({
  initial,
  currentStreak,
  active,
  onClick
}: {
  initial: string;
  currentStreak: number;
  active: boolean;
  onClick: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <>
      <Link
        href="/profile"
        prefetch
        onClick={onClick}
        className={`relative flex h-9 w-9 items-center justify-center rounded-full border bg-ink-900/70 text-sm font-semibold transition hover:border-accent hover:text-accent ${
          currentStreak > 0 ? "profile-fire-aura" : "border-zinc-600 text-zinc-400"
        } ${active ? "border-accent text-accent" : ""}`}
        aria-label="Open profile"
      >
        {initial || "U"}
        {currentStreak === 0 ? <CrackOverlay /> : null}
      </Link>
      <span className="pointer-events-none absolute -bottom-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold leading-none text-black">
        {currentStreak}
      </span>
    </>
  );
}

function formatNotificationTime(value: string) {
  const date = new Date(value);
  const deltaMs = Date.now() - date.getTime();
  const minutes = Math.max(Math.floor(deltaMs / 60000), 0);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

/** Header, loading/empty states and the list. The caller provides the outer box. */
export function NotificationsPanel({
  notifications,
  loading,
  unreadCount,
  onClose
}: {
  notifications: UserNotification[];
  loading: boolean;
  unreadCount: number;
  onClose: () => void;
}) {
  return (
    <>
      <div className="mb-2 flex items-center justify-between px-1">
        <p className="text-sm font-semibold text-zinc-100">Notifications</p>
        <button
          type="button"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-ink-700 text-sm text-muted transition hover:border-accent hover:text-accent"
          onClick={onClose}
          aria-label="Close notifications"
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>
      {loading ? (
        <div className="rounded-xl border border-ink-700 bg-ink-900/60 p-4 text-sm text-muted">
          Loading notifications...
        </div>
      ) : notifications.length === 0 && unreadCount === 0 ? (
        <div className="rounded-xl border border-ink-700 bg-ink-900/60 p-4 text-sm text-muted">
          No notifications yet.
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`rounded-xl border p-3 ${
                notification.read_at
                  ? "border-ink-700 bg-ink-900/55"
                  : "border-accent/40 bg-accent/10"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-zinc-100">
                    {notification.title}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-300">
                    {notification.body}
                  </p>
                </div>
                <span className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-muted">
                  {formatNotificationTime(notification.created_at)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** GM-3: today's XP against the daily goal, as a ring; links to the goal picker on the profile. */
export function DailyGoalRing({ xp, goal, onClick }: { xp: number; goal: number; onClick: (event: MouseEvent<HTMLAnchorElement>) => void }) {
  if (goal <= 0) return null;
  const met = xp >= goal;
  const label = met ? `Daily goal met: ${xp} XP today` : `Daily goal: ${xp} of ${goal} XP today`;
  return (
    <div className="group relative">
      <Link href="/profile#daily-goal" prefetch onClick={onClick} aria-label={label} data-testid="daily-goal-ring" className="block rounded-full">
        <ProgressRing ratio={xp / goal} size={36} stroke={3}>
          <span className={`text-[10px] font-bold ${met ? "text-accent" : "text-zinc-300"}`}>{met ? "✓" : xp}</span>
        </ProgressRing>
      </Link>
      <div className="pointer-events-none absolute right-0 top-full z-20 mt-2 w-48 rounded-xl border border-ink-700 bg-ink-950/95 px-3 py-2 text-center text-xs text-zinc-300 opacity-0 shadow-glow transition duration-200 group-hover:opacity-100">
        {met ? `Goal met: ${xp} XP today. Nice.` : `${xp} / ${goal} XP today`}
      </div>
    </div>
  );
}
