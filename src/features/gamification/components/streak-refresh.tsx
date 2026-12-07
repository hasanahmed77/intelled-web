"use client";

import { useEffect } from "react";

/** Tells the navbar to re-read the streak and notifications (after an attempt was stored). */
export function StreakRefresh() {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("streak-changed"));
  }, []);
  return null;
}
