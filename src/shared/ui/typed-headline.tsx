"use client";

import { useEffect, useState } from "react";

type Line = { text: string; className?: string };

const CHAR_MS = 55;
const LINE_PAUSE_MS = 350;
const START_DELAY_MS = 250;

/**
 * A headline typed out line by line with a blinking caret. The whole text is laid out from the
 * start (letters not yet typed are invisible), so nothing moves or rewraps while it types.
 * Screen readers and reduced-motion users get the whole text at once.
 */
export function TypedHeadline({ lines, className = "" }: { lines: Line[]; className?: string }) {
  const lengths = lines.map((l) => l.text.length).join(",");
  const [typed, setTyped] = useState(0);

  useEffect(() => {
    const sizes = lengths.split(",").map(Number);
    const all = sizes.reduce((a, b) => a + b, 0);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const now = setTimeout(() => setTyped(all), 0);
      return () => clearTimeout(now);
    }
    const lineStarts = new Set(sizes.slice(0, -1).map((_, i) => sizes.slice(0, i + 1).reduce((a, b) => a + b, 0)));
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      count += 1;
      setTyped(count);
      if (count < all) timer = setTimeout(step, lineStarts.has(count) ? LINE_PAUSE_MS : CHAR_MS);
    };
    timer = setTimeout(step, START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [lengths]);

  const starts = lines.map((_, i) => lines.slice(0, i).reduce((n, l) => n + l.text.length, 0));
  return (
    <h1 className={className} aria-label={lines.map((l) => l.text).join(" ")}>
      {lines.map((line, i) => {
        const start = starts[i];
        const shown = Math.max(0, Math.min(line.text.length, typed - start));
        const end = start + line.text.length;
        const last = i === lines.length - 1;
        // The caret sits on the first line not yet finished (pausing at the end of each line).
        const caretHere = typed >= start && (typed <= end || last) && (i === 0 || typed > start);
        return (
          <span key={i} aria-hidden className="block">
            <span className={line.className}>
            {line.text.slice(0, shown)}
            {caretHere && (
              <span className="relative inline-block w-0">
                <span className="type-caret absolute -top-[0.78em] left-[0.06em] h-[0.9em] w-[0.06em] min-w-[3px] rounded-full bg-accent" />
              </span>
            )}
            <span className="invisible">{line.text.slice(shown)}</span>
            </span>
          </span>
        );
      })}
    </h1>
  );
}
