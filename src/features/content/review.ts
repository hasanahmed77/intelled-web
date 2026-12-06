import "server-only";

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, normalize, sep } from "node:path";
import type { ReviewSnapshot } from "@/features/content/review-snapshot";

/**
 * Content review (/admin/review): reads the snapshot made by
 * `npm run content:review`, and records decisions by editing the template's
 * `status:` line and appending to content/<subject>/review-log.json.
 *
 * Works on files, so it's for local development. Set ENABLE_CONTENT_REVIEW
 * to "true" to use it elsewhere. CONTENT_ROOT points it at another folder
 * (used by tests so they never edit the real content).
 */

export function reviewEnabled(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ENABLE_CONTENT_REVIEW === "true";
}

const root = () => process.env.CONTENT_ROOT ?? process.cwd();

export function readReviewSnapshot(subject: string): ReviewSnapshot | null {
  const path = join(root(), ".content-review", `${subject}.json`);
  if (!existsSync(path)) return null;
  return JSON.parse(readFileSync(path, "utf8")) as ReviewSnapshot;
}

export type ReviewDecision = { templateId: string; decision: "approved" | "rejected"; note: string; reviewer: string; at: string };

/** Absolute path of a template file from the snapshot, refusing anything outside content/<subject>/templates. */
function templatePath(subject: string, file: string): string {
  const base = join(root(), "content", subject, "templates") + sep;
  const path = normalize(join(root(), file));
  if (!path.startsWith(base) || !path.endsWith(".ts")) throw new Error(`not a template file: ${file}`);
  return path;
}

/** Current status written in the template file (the snapshot may be older). */
export function fileStatus(subject: string, file: string): "draft" | "approved" | null {
  const path = templatePath(subject, file);
  if (!existsSync(path)) return null;
  const match = /\bstatus:\s*"(draft|approved)"/.exec(readFileSync(path, "utf8"));
  return match ? (match[1] as "draft" | "approved") : null;
}

export function reviewLog(subject: string): ReviewDecision[] {
  const path = join(root(), "content", subject, "review-log.json");
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as ReviewDecision[]) : [];
}

/**
 * Approve: status becomes "approved". Reject: status stays (or goes back to)
 * "draft". Either way the decision and note are logged.
 */
export function recordDecision(subject: string, file: string, entry: Omit<ReviewDecision, "at">): void {
  const path = templatePath(subject, file);
  const text = readFileSync(path, "utf8");
  if (!/\bstatus:\s*"(draft|approved)"/.test(text)) throw new Error(`no status line in ${file}`);
  const status = entry.decision === "approved" ? "approved" : "draft";
  writeFileSync(path, text.replace(/\bstatus:\s*"(draft|approved)"/, `status: "${status}"`));

  const logPath = join(root(), "content", subject, "review-log.json");
  const log = reviewLog(subject);
  log.push({ ...entry, at: new Date().toISOString() });
  writeFileSync(logPath, JSON.stringify(log, null, 2) + "\n");
}
