/**
 * npm run content:publish -- <subject> [--apply] [--include-drafts] [--confirm <host>]
 *
 * Builds worksheets from the subject's templates, compares with the target
 * database and shows what would change. With --apply it writes the changes.
 *
 * Target: the local Supabase by default. For any other database set
 * PUBLISH_SUPABASE_URL and PUBLISH_SUPABASE_SERVICE_ROLE_KEY and pass
 * --confirm <host> matching that URL's host. With --confirm, missing values are
 * read from .env.publish.local (git-ignored, owner-only), so the key is saved
 * once on this machine and never pasted again.
 */
import { execSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { checkTemplates } from "@/features/content/check-content";
import { applyPublish, diffPublish, hasChanges, planPublish, summarizeDiff } from "@/features/content/publish";
import { worksheetCounts } from "@/features/content/status";
import { loadPublishLog, loadTemplates, loadTopics, publishLogPath } from "./lib/load-content";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(name);
  return i === -1 ? undefined : process.argv[i + 1];
}

const PUBLISH_ENV_FILE = ".env.publish.local";

function target() {
  if (arg("--confirm") && existsSync(PUBLISH_ENV_FILE)) {
    process.loadEnvFile(PUBLISH_ENV_FILE); // does not override variables already set
  }
  const url = process.env.PUBLISH_SUPABASE_URL;
  const key = process.env.PUBLISH_SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    const host = new URL(url).host;
    if (arg("--confirm") !== host) {
      throw new Error(`Refusing to publish to ${host} without --confirm ${host}`);
    }
    return { url, key, label: host };
  }
  // A production run with a missing URL or key must fail, not quietly publish to local.
  if (url || key || arg("--confirm")) {
    throw new Error("PUBLISH_SUPABASE_URL and PUBLISH_SUPABASE_SERVICE_ROLE_KEY must both be set (one is empty or missing); nothing was published");
  }
  const raw = execSync("npx supabase status -o json", { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const status = JSON.parse(raw.slice(raw.indexOf("{")));
  return { url: status.API_URL as string, key: status.SERVICE_ROLE_KEY as string, label: "local" };
}

async function main() {
  const subject = process.argv[2];
  if (!subject || subject.startsWith("--")) {
    console.error("Usage: npm run content:publish -- <subject> [--apply] [--include-drafts] [--confirm <host>]");
    process.exit(2);
  }
  const apply = process.argv.includes("--apply");
  const includeDrafts = process.argv.includes("--include-drafts");

  const topics = loadTopics(subject);
  const { templates, problems: loadProblems } = await loadTemplates(subject);
  const check = checkTemplates(topics, templates);
  const errors = [
    ...loadProblems,
    ...check.findings.filter((f) => f.level === "error").map((f) => `${f.templateId}: ${f.message}`)
  ];
  if (errors.length) {
    for (const e of errors) console.error(`ERROR  ${e}`);
    console.error("Content checks failed; nothing published.");
    process.exit(1);
  }

  const plan = planPublish(topics, templates, { includeDrafts });
  for (const p of plan.problems) console.log(`note   ${p}`);

  const { url, key, label } = target();
  const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const diff = await diffPublish(client, plan);

  console.log(`target: ${label}${includeDrafts ? " (including drafts)" : ""}`);
  console.log(summarizeDiff(diff));
  if (!hasChanges(diff)) {
    console.log("Nothing to publish.");
    return;
  }
  if (!apply) {
    console.log("Dry run. Re-run with --apply to publish.");
    return;
  }
  await applyPublish(client, plan, diff);
  console.log("Published.");
  if (label !== "local") {
    // record what's live where, for content:status (commit this file)
    const log = [...loadPublishLog(subject), { at: new Date().toISOString(), target: label, worksheets: worksheetCounts(plan.worksheets) }];
    writeFileSync(publishLogPath(subject), `${JSON.stringify(log, null, 2)}\n`);
    console.log(`Logged in content/${subject}/publish-log.json; commit it.`);
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
