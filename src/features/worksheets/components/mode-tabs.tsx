"use client";

import { type MouseEvent, type ReactNode, useState } from "react";

type Mode = "guided" | "choose";

/**
 * Guided / Choose myself tabs. Both panels are rendered on the server once; switching
 * is instant (no server round trip) and only rewrites `?mode=` in the address bar,
 * so a reload or a shared link opens the same tab. Plain links still work without JS
 * and for opening a tab in a new window.
 */
export function ModeTabs({
  initial,
  basePath,
  guided,
  choose
}: {
  initial: Mode;
  basePath: string;
  guided: ReactNode;
  choose: ReactNode;
}) {
  const [mode, setMode] = useState<Mode>(initial);
  const href = (m: Mode) => (m === "choose" ? `${basePath}?mode=choose` : basePath);

  const select = (m: Mode) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (m === mode) return;
    setMode(m);
    window.history.replaceState(window.history.state, "", href(m));
  };

  const tab = (active: boolean) =>
    `rounded-full px-4 py-1.5 text-sm transition ${active ? "bg-white/10 text-white" : "text-muted hover:text-white"}`;

  return (
    <>
      <nav className="inline-flex rounded-full border border-ink-700 p-1" aria-label="Practice mode">
        <a href={href("guided")} onClick={select("guided")} className={tab(mode === "guided")} aria-current={mode === "guided" ? "page" : undefined}>
          Guided
        </a>
        <a href={href("choose")} onClick={select("choose")} className={tab(mode === "choose")} aria-current={mode === "choose" ? "page" : undefined}>
          Choose myself
        </a>
      </nav>
      <div hidden={mode !== "guided"}>{guided}</div>
      <div hidden={mode !== "choose"}>{choose}</div>
    </>
  );
}
