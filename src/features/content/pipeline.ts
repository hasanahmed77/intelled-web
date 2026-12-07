// AU-6: the steps that take one topic from templates to a checked local publish.

export type PipelineStep = { name: string; command: string; args: string[]; env?: Record<string, string> };

/**
 * check (whole subject) → build (this topic) → publish to the local database →
 * e2e spot check for this topic. Production publishing stays a separate,
 * explicit command (content:publish with --confirm <host>).
 */
export function pipelineSteps(subject: string, paper: number, topic: string, options: { e2e: boolean }): PipelineStep[] {
  const steps: PipelineStep[] = [
    { name: "check", command: "npx", args: ["tsx", "scripts/content-check.ts", subject] },
    { name: "build", command: "npx", args: ["tsx", "scripts/content-build.ts", subject, String(paper), topic] },
    { name: "publish (local)", command: "npx", args: ["tsx", "scripts/content-publish.ts", subject, "--apply"] }
  ];
  if (options.e2e) {
    steps.push({
      name: "e2e spot check",
      command: "npx",
      args: ["playwright", "test", "tests/e2e/topic-spot-check.spec.ts", "--reporter=line"],
      env: { CI: "1", SPOT_TOPIC: `${subject}/${paper}/${topic}` }
    });
  }
  return steps;
}
