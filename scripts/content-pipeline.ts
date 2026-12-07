/**
 * npm run content:pipeline -- <subject> <paper> <topic> [--no-e2e]
 *
 * check → build → publish to the LOCAL database → e2e spot check for the topic.
 * Stops at the first failing step. Needs the local Supabase (npm run db:start).
 * Publishing to production is separate: content:publish with --confirm <host>.
 */
import { spawnSync } from "node:child_process";
import { pipelineSteps } from "@/features/content/pipeline";

function main() {
  const [subject, paperArg, topic] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const paper = Number(paperArg);
  if (!subject || !Number.isInteger(paper) || !topic) {
    console.error("Usage: npm run content:pipeline -- <subject> <paper> <topic> [--no-e2e]");
    process.exit(2);
  }
  // the local publish must never be redirected to another database by the environment
  const env = { ...process.env };
  delete env.PUBLISH_SUPABASE_URL;
  delete env.PUBLISH_SUPABASE_SERVICE_ROLE_KEY;

  const steps = pipelineSteps(subject, paper, topic, { e2e: !process.argv.includes("--no-e2e") });
  for (const [i, step] of steps.entries()) {
    console.log(`\n▶ ${i + 1}/${steps.length} ${step.name}`);
    const result = spawnSync(step.command, step.args, { stdio: "inherit", env: { ...env, ...step.env } });
    if (result.status !== 0) {
      console.error(`\n✗ ${step.name} failed; stopped.`);
      process.exit(result.status ?? 1);
    }
  }
  console.log(`\n✓ ${subject} paper ${paper} ${topic}: checked, built, published locally${steps.length === 4 ? ", spot-checked" : ""}.`);
  console.log("To publish to production: content:publish with PUBLISH_SUPABASE_URL/KEY and --confirm <host> (owner's go-ahead).");
}

main();
