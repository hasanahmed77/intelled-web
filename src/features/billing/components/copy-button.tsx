"use client";

import { useState } from "react";

/** Copies a value (e.g. the bKash number) and says so for two seconds. */
export function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="rounded-full border border-ink-700 px-3 py-1 text-xs font-medium text-zinc-300 transition hover:border-accent hover:text-accent"
    >
      {copied ? "Copied" : label}
    </button>
  );
}
