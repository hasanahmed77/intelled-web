import { describe, expect, it } from "vitest";
import { pipelineSteps } from "@/features/content/pipeline";

describe("pipelineSteps", () => {
  it("checks, builds, publishes locally, then spot-checks that topic", () => {
    const steps = pipelineSteps("maths-b", 1, "sets", { e2e: true });
    expect(steps.map((s) => s.name)).toEqual(["check", "build", "publish (local)", "e2e spot check"]);
    expect(steps[1].args).toEqual(["tsx", "scripts/content-build.ts", "maths-b", "1", "sets"]);
    expect(steps[3].env).toEqual({ CI: "1", SPOT_TOPIC: "maths-b/1/sets" });
  });

  it("never publishes anywhere but the local database", () => {
    const publish = pipelineSteps("maths-b", 2, "sets", { e2e: false }).find((s) => s.name.startsWith("publish"))!;
    expect(publish.args).not.toContain("--confirm");
    expect(publish.env).toBeUndefined();
  });

  it("can skip the e2e step", () => {
    expect(pipelineSteps("maths-b", 1, "sets", { e2e: false }).map((s) => s.name)).not.toContain("e2e spot check");
  });
});
