import { CROWN_LABEL, type Crown } from "@/features/gamification/crowns";

const CROWN_STYLE: Record<Crown, { icon: string; pill: string; fill: string }> = {
  easy: { icon: "text-zinc-400", pill: "border-ink-700 text-zinc-300", fill: "none" },
  medium: { icon: "text-amber-600", pill: "border-amber-700/50 text-amber-500", fill: "none" },
  hard: { icon: "text-zinc-100", pill: "border-zinc-400/50 text-zinc-100", fill: "none" },
  mastered: { icon: "text-accent", pill: "border-accent/60 text-accent", fill: "currentColor" }
};

export function CrownIcon({ crown, className = "h-3.5 w-3.5" }: { crown: Crown; className?: string }) {
  const style = CROWN_STYLE[crown];
  return (
    <svg viewBox="0 0 24 24" className={`${className} ${style.icon}`} fill={style.fill} stroke="currentColor" strokeWidth={2} strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" />
    </svg>
  );
}

/** GM-5: the crown for a topic's guided-path level (Easy, Medium, Hard, Mastered). */
export function TopicCrown({ crown, size = "sm" }: { crown: Crown; size?: "sm" | "md" }) {
  const style = CROWN_STYLE[crown];
  const sm = size === "sm";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border ${style.pill} ${sm ? "px-1.5 text-[10px] leading-4" : "px-3 py-1 text-xs uppercase tracking-widest"}`}
      data-testid="topic-level"
      data-crown={crown}
      title={`${CROWN_LABEL[crown]} crown`}
    >
      <CrownIcon crown={crown} className={sm ? "h-3 w-3" : "h-3.5 w-3.5"} />
      {CROWN_LABEL[crown]}
    </span>
  );
}
