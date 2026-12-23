import { describe, expect, it } from "vitest";
import { generateQuestion } from "@/features/content/template";
import { loadTemplateFiles } from "../../../scripts/lib/load-content";
import { readableStrings, textStyleProblem } from "@/features/content/text-style";

const SEEDS = 8;
/** Any "^" outside \( \): e^(−t/RC), (½)^3, kg^(−½). The shared check only looks for "10^". */
const anyCaret = (s: string) => {
  const plain = s.replace(/\\\(.*?\\\)/g, "");
  return plain.includes("^") ? `plain-text power: ${plain.slice(Math.max(0, plain.indexOf("^") - 30), plain.indexOf("^") + 20)}` : null;
};

describe("IAL Physics text is written for students", async () => {
  const { files } = await loadTemplateFiles("ial-physics");
  it.each(files.map((f) => [f.template.id, f.template] as const))("%s", (_, template) => {
    const problems: string[] = [];
    for (const difficulty of template.difficulties)
      for (let seed = 1; seed <= SEEDS; seed++) {
        let q;
        try {
          q = generateQuestion(template, { seed, difficulty });
        } catch {
          continue;
        }
        for (const s of readableStrings(q)) {
          const bad = textStyleProblem(s) ?? anyCaret(s);
          if (bad) problems.push(`${difficulty} seed ${seed}: ${bad}`);
        }
      }
    expect([...new Set(problems)].slice(0, 5)).toEqual([]);
  });
});
