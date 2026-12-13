import "server-only";

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as files from "@/features/content/review-files";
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

export type { ReviewDecision } from "@/features/content/review-files";

export const fileStatus = (subject: string, file: string) => files.fileStatus(root(), subject, file);
export const reviewLog = (subject: string) => files.reviewLog(root(), subject);
/**
 * Approve: status becomes "approved". Reject: status stays (or goes back to)
 * "draft". Either way the decision and note are logged.
 */
export const recordDecision = (subject: string, file: string, entry: Omit<files.ReviewDecision, "at">) =>
  files.recordDecision(root(), subject, file, entry);
