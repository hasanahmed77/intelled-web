import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import mathsB from "../../../content/maths-b/topics.json";
import { checkTemplates } from "@/features/content/check-content";
import { findTopic, idPrefix, patternCatalogueSource, patternLetter, templateId, templateSource } from "@/features/content/scaffold";
import type { Template } from "@/features/content/template";
import { subjectTopicsSchema } from "@/features/content/topics";

const topics = subjectTopicsSchema.parse(mathsB);
// inside the repo so the generated file's "@/..." import resolves
const dir = join(process.cwd(), "src/features/content", `scaffold-tmp-${process.pid}`);
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("ids and names", () => {
  it("takes the prefix from existing ids, else the subject's initials", () => {
    expect(idPrefix("maths-b", ["mb1-sets-list-members"])).toBe("mb");
    expect(idPrefix("physics", [])).toBe("p");
    expect(idPrefix("further-maths", [])).toBe("fm");
  });

  it("builds ids from paper, topic and a hyphenated name", () => {
    expect(templateId("mb", 2, "sets", "venn-survey")).toBe("mb2-sets-venn-survey");
    expect(() => templateId("mb", 1, "sets", "Venn Survey")).toThrow(/hyphens/);
  });

  it("finds topics and checks the paper", () => {
    expect(findTopic(topics, "sets", 1).id).toBe("sets");
    expect(() => findTopic(topics, "nope")).toThrow(/unknown topic/);
  });

  it("makes pattern letters from the topic label", () => {
    expect(patternLetter(findTopic(topics, "sets"))).toBe("SV"); // "Sets and Venn diagrams"
    expect(patternLetter(findTopic(topics, "simultaneous-equations"))).toBe("SE");
  });
});

describe("pattern catalogue starter", () => {
  it("has the catalogue sections and every spec point of the topic", () => {
    const topic = findTopic(topics, "sets");
    const md = patternCatalogueSource({ topics, topic });
    for (const heading of ["# Pattern catalogue: Sets and Venn diagrams (4MB1, spec 2A–2I)", "## Where Sets and Venn diagrams appears", "## Patterns", "### SV1 ·", "## What this means for the build", "## Spec coverage"]) {
      expect(md).toContain(heading);
    }
    for (const ref of topic.specRefs) expect(md).toMatch(new RegExp(`\\| ${ref} `));
  });
});

describe("template starter", () => {
  it("loads as a draft template that content:check reports as unfinished (not a crash)", async () => {
    const topic = findTopic(topics, "sets", 1);
    const id = templateId("mb", 1, "sets", "scaffold-check");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "starter.ts");
    writeFileSync(file, templateSource({ topics, id, paper: 1, topic, pattern: "S1: list members" }));
    const template = ((await import(file)) as { default: Template<unknown> }).default;
    expect(template).toMatchObject({ id, subject: "maths-b", paper: 1, topic: "sets", status: "draft", specRefs: topic.specRefs });

    const report = checkTemplates(topics, [template]);
    const errors = report.findings.filter((f) => f.level === "error");
    expect(errors.length).toBeGreaterThan(0);
    expect(errors.map((e) => e.message).join("\n")).toMatch(/TODO/);
  });
});
