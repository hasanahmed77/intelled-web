import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import chemistry from "../../../content/chemistry/topics.json";
import furtherPure from "../../../content/further-pure/topics.json";
import ialMaths from "../../../content/ial-maths/topics.json";
import mathsB from "../../../content/maths-b/topics.json";
import { subjectTopicsSchema, topicsForPaper, type SubjectTopics } from "@/features/content/topics";

function clone(): SubjectTopics {
  return JSON.parse(JSON.stringify(mathsB));
}

function errorsFor(data: unknown) {
  const result = subjectTopicsSchema.safeParse(data);
  return result.success ? [] : result.error.issues.map((i) => i.message);
}

// Points whose letter the PDF text puts on a line of its own (checked by hand against the PDF).
const LAYOUT_MISSES: Record<string, string[]> = { "further-pure": ["10E"] };

describe.each([
  ["maths-b", mathsB],
  ["further-pure", furtherPure]
])("%s topics.json", (subject, json) => {
  it("is valid", () => {
    expect(errorsFor(json)).toEqual([]);
  });

  it("covers all 10 specification sections", () => {
    const data = subjectTopicsSchema.parse(json);
    expect(data.sections.map((s) => s.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("lists topics for both papers", () => {
    const data = subjectTopicsSchema.parse(json);
    expect(topicsForPaper(data, 1).length).toBeGreaterThan(0);
    expect(topicsForPaper(data, 2).length).toBeGreaterThan(0);
  });

  // Runs only where the git-ignored source pack has been fetched and extracted
  // (npm run sources:fetch -- <subject>; npm run sources:extract -- <subject>).
  const specText = join(process.cwd(), `sources/${subject}/pearson/specification.txt`);
  it.skipIf(!existsSync(specText))("has every lettered point that appears in the specification", () => {
    const text = readFileSync(specText, "utf8");
    const data = subjectTopicsSchema.parse(json);
    const ours = new Set(data.sections.flatMap((s) => s.points.map((p) => p.ref)));

    // Each content section starts with "<n>  <Title>" and lists points as "A   ...", "B   ...".
    const found: string[] = [];
    for (const section of data.sections) {
      const start = text.search(new RegExp(`^\\f?${section.id}\\s+${section.title.split(" ")[0]}`, "m"));
      expect(start, `section ${section.id} heading`).toBeGreaterThan(-1);
      const next = data.sections.find((s) => s.id === section.id + 1);
      const end = next
        ? text.search(new RegExp(`^\\f?${next.id}\\s+${next.title.split(" ")[0]}`, "m"))
        : text.search(/^\f?3 Assessment information/m);
      const body = text.slice(start, end);
      for (const match of body.matchAll(/^\s{0,4}([A-N])\s{1,5}[A-Z‘']/gm)) {
        found.push(`${section.id}${match[1]}`);
      }
    }
    found.push(...(LAYOUT_MISSES[subject] ?? []));
    const missing = [...new Set(found)].filter((ref) => !ours.has(ref));
    expect(missing).toEqual([]);
    expect(ours.size).toBe(new Set(found).size);
  });
});

describe("chemistry topics.json", () => {
  it("is valid, with every spec point in one topic and C points only on Paper 2 topics", () => {
    expect(errorsFor(chemistry)).toEqual([]);
    const data = subjectTopicsSchema.parse(chemistry);
    expect(data.sections.map((s) => s.id)).toEqual([1, 2, 3, 4]);
    for (const topic of data.topics) {
      const titles = topic.specRefs.map((ref) => data.sections.flatMap((s) => s.points).find((p) => p.ref === ref)!.title);
      const onlyC = titles.every((t) => (/\(([^)]*)\)$/.exec(t)?.[1] ?? "").split(/,\s*/).every((range) => /C$/.test(range)));
      if (onlyC) expect(topic.papers, topic.id).toEqual([2]);
    }
  });
});

describe("topic rules", () => {
  it("rejects a spec point that is in no topic", () => {
    const data = clone();
    data.topics = data.topics.filter((t) => t.id !== "bearings");
    expect(errorsFor(data)).toContain("spec point 9D is not in any topic");
  });

  it("rejects a spec point in two topics", () => {
    const data = clone();
    data.topics[0].specRefs.push("1K");
    expect(errorsFor(data)).toContain("spec point 1K is in both number-and-factors and standard-form");
  });

  it("rejects unknown spec points, papers and duplicate ids", () => {
    const data = clone();
    data.topics[0].specRefs.push("1Z");
    data.topics[1].papers.push(3);
    data.topics[2].id = data.topics[3].id;
    const errors = errorsFor(data);
    expect(errors).toContain("topic number-and-factors uses unknown spec point 1Z");
    expect(errors).toContain("topic indices-and-surds lists unknown paper 3");
    expect(errors).toContain(`topic id ${data.topics[3].id} is used twice`);
  });

  it("only lists a topic under the papers it names", () => {
    const data = clone();
    data.topics[0].papers = [2];
    const parsed = subjectTopicsSchema.parse(data);
    expect(topicsForPaper(parsed, 1).map((t) => t.id)).not.toContain("number-and-factors");
    expect(topicsForPaper(parsed, 2).map((t) => t.id)).toContain("number-and-factors");
  });
});

describe("ial-maths topics.json (one unit per paper)", () => {
  const data = subjectTopicsSchema.parse(ialMaths);

  it("is valid, with every topic on exactly one unit, the unit of its section", () => {
    expect(errorsFor(ialMaths)).toEqual([]);
    expect(data.topics.every((t) => t.papers.length === 1 && t.papers[0] === t.section)).toBe(true);
  });

  it("names the six units P1-P4, S1 and M1", () => {
    expect(data.papers.map((p) => p.short)).toEqual(["P1", "P2", "P3", "P4", "S1", "M1"]);
    expect(data.papers.map((p) => p.code)).toEqual(["WMA11", "WMA12", "WMA13", "WMA14", "WST01", "WME01"]);
    for (const paper of data.papers) expect(topicsForPaper(data, paper.id).length).toBeGreaterThan(0);
  });

  it("rejects a badly formed short label", () => {
    const bad = JSON.parse(JSON.stringify(ialMaths));
    bad.papers[0].short = "Pure 1";
    expect(errorsFor(bad).length).toBeGreaterThan(0);
  });
});
