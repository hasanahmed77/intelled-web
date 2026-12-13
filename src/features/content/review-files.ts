/**
 * Review decisions on files: a template's `status:` line and content/<subject>/review-log.json.
 * Plain Node (no server-only), shared by /admin/review and `npm run content:approve`.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, normalize, sep } from "node:path";

export type ReviewDecision = { templateId: string; decision: "approved" | "rejected"; note: string; reviewer: string; at: string };

const STATUS = /\bstatus:\s*"(draft|approved)"/;

/** Absolute path of a template file (relative to root), refusing anything outside content/<subject>/templates. */
export function templatePath(root: string, subject: string, file: string): string {
  const base = join(root, "content", subject, "templates") + sep;
  const path = normalize(file.startsWith(root) ? file : join(root, file));
  if (!path.startsWith(base) || !path.endsWith(".ts")) throw new Error(`not a template file: ${file}`);
  return path;
}

/** Current status written in the template file. */
export function fileStatus(root: string, subject: string, file: string): "draft" | "approved" | null {
  const path = templatePath(root, subject, file);
  if (!existsSync(path)) return null;
  const match = STATUS.exec(readFileSync(path, "utf8"));
  return match ? (match[1] as "draft" | "approved") : null;
}

export function reviewLog(root: string, subject: string): ReviewDecision[] {
  const path = join(root, "content", subject, "review-log.json");
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as ReviewDecision[]) : [];
}

/**
 * Approve: status becomes "approved". Reject: status stays (or goes back to) "draft".
 * Either way the decision and note are logged.
 */
export function recordDecision(root: string, subject: string, file: string, entry: Omit<ReviewDecision, "at">, at = new Date()): void {
  const path = templatePath(root, subject, file);
  const text = readFileSync(path, "utf8");
  if (!STATUS.test(text)) throw new Error(`no status line in ${file}`);
  const status = entry.decision === "approved" ? "approved" : "draft";
  writeFileSync(path, text.replace(STATUS, `status: "${status}"`));

  const logPath = join(root, "content", subject, "review-log.json");
  const log = reviewLog(root, subject);
  log.push({ ...entry, at: at.toISOString() });
  writeFileSync(logPath, JSON.stringify(log, null, 2) + "\n");
}
