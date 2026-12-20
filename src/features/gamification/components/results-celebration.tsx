"use client";

import { useEffect, useState } from "react";
import { ProgressRing } from "@/shared/ui/progress-ring";

const CONFETTI_COLOURS = ["#facc15", "#fde68a", "#ffffff", "#f59e0b", "#a3e635"];

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Counts from 0 up to `to` over about a second (straight to `to` with reduced motion or when not fresh). */
function useCountUp(to: number, animate: boolean) {
  const [value, setValue] = useState(animate ? 0 : to);
  useEffect(() => {
    if (!animate || to <= 0) {
      const id = window.setTimeout(() => setValue(to), 0);
      return () => window.clearTimeout(id);
    }
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 1000);
      setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [to, animate]);
  return value;
}

/**
 * GM-4: what this set earned. XP counts up, full marks get confetti, and the streak and
 * daily goal show where they stand now. Animates only right after submitting, and never
 * with reduced motion.
 */
export function ResultsCelebration({
  xp,
  fullMarks,
  streak,
  dailyXp,
  dailyGoal,
  fresh
}: {
  xp: number | null;
  fullMarks: boolean;
  streak: number;
  dailyXp: number;
  dailyGoal: number;
  fresh: boolean;
}) {
  const reduced = useReducedMotion();
  const animate = fresh && !reduced;
  const shownXp = useCountUp(xp ?? 0, animate);
  const met = dailyXp >= dailyGoal;
  return (
    <div className="card relative grid gap-4 overflow-hidden p-5 sm:grid-cols-3" data-testid="results-celebration">
      {fullMarks && animate ? <Confetti /> : null}
      <div>
        <p className="text-xs uppercase tracking-widest text-muted">{fullMarks ? "Full marks" : "Earned"}</p>
        <p className="mt-1 text-3xl font-semibold text-accent" data-testid="xp-earned">
          +{shownXp} XP
        </p>
        <p className="text-xs text-muted">{xp === null ? "XP from before results showed it" : xp === 0 ? "Beat your best score to earn XP on a retry" : fullMarks ? "Every mark. Brilliant." : "Nice work."}</p>
      </div>
      <div>
        <p className="text-xs uppercase tracking-widest text-muted">Streak</p>
        <p className="mt-1 text-3xl font-semibold" data-testid="results-streak">
          {streak} <span className="text-base font-normal text-muted">{streak === 1 ? "day" : "days"}</span>
        </p>
        <p className="text-xs text-muted">{streak > 1 ? "Keep the chain going tomorrow." : "Practise tomorrow to build a streak."}</p>
      </div>
      <div className="flex items-center gap-3">
        <ProgressRing ratio={dailyGoal > 0 ? dailyXp / dailyGoal : 0} size={52} stroke={5}>
          <span className={`text-xs font-semibold ${met ? "text-accent" : "text-zinc-200"}`}>{met ? "✓" : dailyXp}</span>
        </ProgressRing>
        <div>
          <p className="text-xs uppercase tracking-widest text-muted">Daily goal</p>
          <p className="text-sm font-semibold" data-testid="results-daily-goal">
            {met ? "Met for today" : `${dailyXp} / ${dailyGoal} XP`}
          </p>
        </div>
      </div>
    </div>
  );
}

function Confetti() {
  // fixed pieces (no randomness in render), each falling at its own angle and delay
  const pieces = Array.from({ length: 28 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i % 7) * 0.08,
    drift: ((i % 5) - 2) * 18,
    colour: CONFETTI_COLOURS[i % CONFETTI_COLOURS.length],
    rotate: (i * 47) % 360
  }));
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true" data-testid="confetti">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece absolute top-0 h-2 w-1.5 rounded-sm"
          style={{ left: `${p.left}%`, background: p.colour, animationDelay: `${p.delay}s`, ["--drift" as string]: `${p.drift}px`, ["--rot" as string]: `${p.rotate}deg` }}
        />
      ))}
    </div>
  );
}
