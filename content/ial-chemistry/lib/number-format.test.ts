import { describe, expect, it } from "vitest";
import { generateQuestion } from "@/features/content/template";
import { readableStrings, textStyleProblem } from "@/features/content/text-style";
import { loadTemplateFiles } from "../../../scripts/lib/load-content";
import { realMinus } from "./common";

/**
 * Text students read, with the shared check (src/features/content/text-style.ts): no e-notation,
 * no plain-text 10^, no hyphen as a minus sign, no "..". Answers keep the significant figures asked for.
 */
const SEEDS = 12;

describe("realMinus", () => {
  it("prints a minus sign before numbers outside LaTeX only", () => {
    expect(realMinus("ΔcH is -2021 kJ (-101 °C); = -10 800 K")).toBe("ΔcH is −2021 kJ (−101 °C); = −10 800 K");
    expect(realMinus("2-methylpropane, propan-1-ol, \\(10^{-4}\\)")).toBe("2-methylpropane, propan-1-ol, \\(10^{-4}\\)");
    expect(textStyleProblem(realMinus("M1 -122 = 30"))).toBeNull();
  });
});

describe("IAL Chemistry text passes the shared style check", async () => {
  const { files } = await loadTemplateFiles("ial-chemistry");
  it.each(files.map((f) => [f.template.id, f.template] as const))("%s", (_, template) => {
    const problems: string[] = [];
    for (const difficulty of template.difficulties)
      for (let seed = 1; seed <= SEEDS; seed++) {
        let q;
        try { q = generateQuestion(template, { seed, difficulty }); } catch { continue; }
        for (const s of readableStrings(q)) {
          const bad = textStyleProblem(s);
          if (bad) problems.push(`${difficulty} seed ${seed}: ${bad}`);
        }
      }
    expect([...new Set(problems)].slice(0, 5)).toEqual([]);
  });
});

const SF_WORD: Record<string, number> = { two: 2, three: 3, four: 4 };
/** Significant figures shown in a number as written ("85" → 2, "85.0" → 3, "0.0500" → 3; trailing zeros of a whole number count). */
export function shownSf(num: string): number {
  const digits = num.replace(/[−\-+\s ]/g, "").replace(/^0*\.?0*/, "").replace(".", "");
  return digits.length;
}
/** The answer in a part's last A/B mark line, when the part asks for a number of significant figures. */
export function droppedZero(stem: string, markScheme: string[]): string | null {
  const want = /\b(two|three|four) significant figures/.exec(stem)?.[1];
  if (!want) return null;
  const line = [...markScheme].reverse().find((l) => /^[AB]\d/.test(l));
  if (!line) return null;
  const value = line.replace(/^[AB]\d\s*/, "").split("=").pop()!.trim();
  const num = value.match(/^[−\-+]?\d[\d  ]*(?:\.\d+)?/)?.[0];
  if (!num) return null;
  return shownSf(num) < SF_WORD[want] ? `"${line}" for ${want} significant figures` : null;
}

describe("droppedZero", () => {
  it("flags a dropped trailing zero only", () => {
    expect(droppedZero("Give your answer to three significant figures.", ["M1 x", "A1 85 g"])).toMatch(/85 g/);
    expect(droppedZero("Give your answer to three significant figures.", ["A1 85.0 g"])).toBeNull();
    expect(droppedZero("Give your answer to three significant figures.", ["A1 0.0500 mol"])).toBeNull();
    expect(droppedZero("Give your answer to three significant figures.", ["A1 9880 cm³"])).toBeNull();
    expect(droppedZero("Calculate the mass.", ["A1 85 g"])).toBeNull();
    expect(droppedZero("Give your answer to three significant figures.", ["A1 88 ÷ 106 × 100 = 83.0%"])).toBeNull();
    expect(droppedZero("Give your answer to two significant figures.", ["B1 0.04 ÷ 10.0 × 100 = 0.4 %"])).toMatch(/0.4 %/);
  });
});

describe("IAL Chemistry answers keep the significant figures asked for", async () => {
  const { files } = await loadTemplateFiles("ial-chemistry");
  it.each(files.map((f) => [f.template.id, f.template] as const))("%s", (_, template) => {
    const problems: string[] = [];
    for (const difficulty of template.difficulties)
      for (let seed = 1; seed <= SEEDS; seed++) {
        let q;
        try { q = generateQuestion(template, { seed, difficulty }); } catch { continue; }
        for (const part of q.content.parts) {
          const bad = droppedZero(part.stem, part.markScheme);
          if (bad) problems.push(`${difficulty} seed ${seed} (${part.id}): ${bad}`);
        }
      }
    expect([...new Set(problems)].slice(0, 5)).toEqual([]);
  });
});
